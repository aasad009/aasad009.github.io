"""Human Mechanical Atlas v1. Standard-library access and bounded summary interpolation."""
from bisect import bisect_left
from collections import defaultdict
from copy import deepcopy
from gzip import GzipFile
from io import BytesIO
import json
from math import isfinite, prod
from numbers import Real
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import urlopen

__all__ = ["Atlas"]


def _finite(value):
    return isinstance(value, Real) and not isinstance(value, bool) and isfinite(value)


def _linear(x, y, target):
    if not _finite(target) or not x[0] <= target <= x[-1]:
        raise ValueError(f"Input must be finite and within [{x[0]}, {x[-1]}]")
    i = bisect_left(x, target)
    if x[i] == target:
        return y[i], [i]
    u = (target - x[i-1]) / (x[i] - x[i-1])
    return (1-u)*y[i-1] + u*y[i], [i-1, i]


class Atlas:
    """Open a local directory or atlas.json. Network access requires an explicit URL."""

    @classmethod
    def from_url(cls, url):
        """Load a trusted public HTTP(S) atlas directory or atlas.json URL."""
        return cls(url=url)

    def __init__(self, path=None, *, url=None):
        if url is not None and path is not None:
            raise ValueError("Choose either path or url")
        self._url = None
        if url is not None:
            parts = urlsplit(url)
            if (parts.scheme not in ('https','http') or not parts.hostname
                    or parts.username is not None or parts.query or parts.fragment):
                raise ValueError("Expected a public HTTP(S) directory or atlas.json URL")
            self._url = url.removesuffix('/atlas.json').rstrip('/') + '/'
        else:
            p = Path(path) if path is not None else Path(__file__).resolve().parent
            self._directory = p.parent if p.name == 'atlas.json' else p
        self._d = json.loads(self._read('atlas.json'))
        d = self._d
        if d['version'].split('.')[0] != '1':
            raise ValueError("Expected atlas v1")
        self.version, self.date = d['version'], d['date']
        self._volumes = {}
        self._obs = {o['id']: o for o in d['observations']}
        if len(self._obs) != len(d['observations']):
            raise ValueError('Nonunique observation IDs')
        self._links = defaultdict(list)
        for link in d['mappings']:
            self._links[link['test']].append(link)
        self._series = defaultdict(list)
        for name, series in d['series'].items():
            self._series[series['test']].append(name)

    def _read(self, name):
        if name not in ('atlas.json', 'knee.gz', 'brain.gz'):
            raise ValueError("Unknown atlas asset")
        if self._url is None:
            return (self._directory / name).read_bytes()
        with urlopen(self._url + name, timeout=30) as response:
            data = response.read(32_000_001)
        if len(data) > 32_000_000:
            raise ValueError("Oversized v1 asset")
        return data

    def _record(self, o):
        d = self._d
        t = d['tests'][o['test']]
        m = o['metadata']
        subject = d['subjects'][t['subject']]
        flags = ['prediction_uncertainty_unknown']
        if m.get('inversion') or 'inverse' in o['evidence'].lower():
            flags.append('inverse_estimate')
        if 'fit' in o['evidence'].lower():
            flags.append('fitted_response')
        if m.get('quality') in ('flagged', 'invalid', 'excluded') or not _finite(o['value']):
            flags.append('invalid_for_prediction')
        if o['spread'] is None:
            flags.append('spread_unavailable')
        if subject['study_or_group_n'] is None:
            flags.append('sample_size_unknown')
        elif subject['study_or_group_n'] == 1:
            flags.append('single_source_specimen_or_subject')
        return deepcopy(dict(o, **t, study=d['sources'][t['source']], population=subject,
                             mappings=self._links[o['test']], flags=flags,
                             series_ids=self._series[o['test']]))

    def query(self, *, source=None, site=None, scale=None, protocol=None,
              system=None, test=None, quantity=None, regime=None, subject=None):
        """Return individual observations. Filters are exact matches, combined by AND."""
        filters = {k: v for k, v in locals().items() if k != 'self' and v is not None}
        result = []
        for o in self._obs.values():
            t = self._d['tests'][o['test']]
            if all(o.get(k, t.get(k)) == v for k,v in filters.items()):
                result.append(self._record(o))
        return result

    def grouped(self, **filters):
        """Group observations without averaging across subjects, sites or protocols."""
        groups = defaultdict(list)
        for o in self.query(**filters):
            key = tuple(o[k] for k in ('source','protocol','scale','subject','site','test','quantity','unit'))
            groups[key].append(o)
        return dict(groups)

    def voxel(self, grid, x, y, z):
        """Query integer, zero-based xyz. Associations are anatomy lookups only."""
        g = self._d['grids'][grid]
        xyz = (x, y, z)
        dims = g['dims']
        if not all(type(i) is int and 0 <= i < n for i,n in zip(xyz,dims)):
            raise ValueError(f"Expected integer xyz in grid dimensions {dims}")
        n = prod(dims)
        if grid not in self._volumes:
            if n > 16_000_000 or g['file'] != grid + '.gz':
                raise ValueError("Unexpected volume metadata")
            blob = self._read(g['file'])
            if blob.startswith(b'\x1f\x8b'):
                with GzipFile(fileobj=BytesIO(blob)) as stream:
                    blob = stream.read(2*n + 1)
            if len(blob) != 2*n:
                raise ValueError("Wrong image or label count")
            self._volumes[grid] = blob
        p = (z*dims[1] + y)*dims[0] + x
        label = self._volumes[grid][n+p]
        groups = [gid for gid,v in self._d['groups'].items()
                  if v['grid'] == grid and label and label in v['labels']]
        tests = sorted({m['test'] for m in self._d['mappings']
                        if m['voxel_group'] in groups and m['kind']=='anatomical_proxy'})
        mm = [sum(a*b for a,b in zip(row, xyz + (1,))) for row in g['affine'][:3]]
        return dict(grid=grid, xyz=xyz, reference_mm=mm, label=label,
                    anatomy=g['labels'].get(str(label), 'Background'), voxel_groups=groups,
                    association='anatomical_proxy' if tests else 'unmapped',
                    registered_to_subject=False, tests=tests,
                    observations=[self._record(o) for o in self._obs.values() if o['test'] in tests])

    def series_ids(self, *, eligible_only=False, **filters):
        """List matching series, including read-only series unless restricted."""
        tests = {o['test'] for o in self.query(**filters)}
        return [name for name,s in self._d['series'].items()
                if s['test'] in tests
                and (filters.get('quantity') is None or s['response']['quantity']==filters['quantity'])
                and (not eligible_only or self.series(name)['eligible'])]

    def series(self, name):
        """Read a published summary series, its provenance and prediction exclusions."""
        s = deepcopy(self._d['series'][name])
        test = self._d['tests'][s['test']]
        x,y = s['axis'],s['response']
        xs,ys = x['values'],y['values']
        records = [self._record(self._obs[k]) for k in s['observations']]
        blocked = []
        if (test['regime'],x['quantity'],x['unit']) not in {
                ('static','Strain','%'), ('force_ramp','Anterior force','N')}:
            blocked.append('unsupported_regime_or_input')
        if (s['representation'] != 'reported_summary' or len(xs)<2
                or not len(xs)==len(ys)==len(records)
                or not all(_finite(v) for v in xs+ys)
                or any(a>=b for a,b in zip(xs,xs[1:]))):
            blocked.append('invalid_series')
        if len({(r['scale'],r['statistic'],r['evidence']) for r in records}) != 1:
            blocked.append('inconsistent_summaries')
        for i,r in enumerate(records):
            m=r['metadata']
            if (r['test']!=s['test'] or (r['quantity'],r['unit'])!=(y['quantity'],y['unit'])
                    or (m.get('input_name'),m.get('input_unit'))!=(x['quantity'],x['unit'])
                    or i>=len(xs) or i>=len(ys) or m.get('input_value')!=xs[i] or r['value']!=ys[i]):
                blocked.append('inconsistent_provenance')
            blocked.extend(k for k in r['flags'] if k in ('invalid_for_prediction','inverse_estimate',
                            'sample_size_unknown','single_source_specimen_or_subject'))
        return dict(s, id=name, records=records, eligible=not blocked, exclusions=sorted(set(blocked)))

    def _checked(self, name, unit):
        s = self.series(name)
        if not s['eligible']:
            raise ValueError(f"{name} is read-only: {s['exclusions']}")
        if unit != s['axis']['unit']:
            raise ValueError("Expected input unit " + s['axis']['unit'])
        return s

    def predict(self, name, value, *, unit):
        """Bounded linear interpolation of one population summary."""
        return self.simulate(name, [value], unit=unit)[0]

    def simulate(self, name, values, *, unit):
        """Independent input evaluations, with no concept of elapsed time or memory."""
        s = self._checked(name, unit)
        r = s['records'][0]
        result = []
        for value in values:
            y, indices = _linear(s['axis']['values'], s['response']['values'], value)
            result.append(dict(series=name, study=r['source'], doi=r['study']['doi'],
                group=r['population']['group'], protocol=r['protocol'], site=r['site'], scale=r['scale'],
                input_name=s['axis']['quantity'], input_value=value, input_unit=unit,
                quantity=r['quantity'], value=y, unit=r['unit'], statistic=r['statistic'],
                method='reported' if len(indices)==1 else 'linear_interpolation',
                evidence=r['evidence'], observations=[s['observations'][i] for i in indices],
                limits=r['limits'], subject_specific=False, prediction_interval=None,
                flags=sorted({f for i in indices for f in s['records'][i]['flags']})))
        return result

    def validate(self, name):
        """Leave out each interior input once. Endpoints are never extrapolated."""
        s = self._checked(name, self._d['series'][name]['axis']['unit'])
        x,y = s['axis']['values'],s['response']['values']
        if len(x)<3:
            raise ValueError("At least three input levels are required")
        result=[]
        for i in range(1,len(x)-1):
            estimate,_ = _linear(x[:i]+x[i+1:], y[:i]+y[i+1:], x[i])
            result.append(dict(series=name, omitted=s['observations'][i], input_value=x[i],
                input_unit=s['axis']['unit'], reported=y[i], estimated=estimate,
                unit=s['response']['unit'], absolute_error=abs(estimate-y[i]),
                absolute_error_pct=100*abs((estimate-y[i])/y[i]) if y[i] else None))
        return result
