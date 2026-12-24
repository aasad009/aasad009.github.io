function out = atlas_read(site, activity, root)
%ATLAS_READ Read local atlas evidence and an optional simulated knee map.
%   x = atlas_read('Medial meniscus', 'Level walking', '.')
%   x = atlas_read() lists all sites and evidence. See bindings.txt.
if nargin < 1, site = ''; end
if nargin < 2, activity = ''; end
if nargin < 3, root = '.'; end
site = strtrim(char(site));
activity = strtrim(char(activity));
a = jsondecode(fileread(fullfile(root, 'atlas.json')));
out.atlas = a;
rows = a.observations;
if iscell(rows), rows = vertcat(rows{:}); end
for j = 1:numel(rows)
    % jsondecode converts hyphens in JSON object keys to underscores.
    key = matlab.lang.makeValidName(rows(j).test);
    t = a.tests.(key);
    rows(j).site = t.site;
    rows(j).source = t.source;
    rows(j).subject = t.subject;
    rows(j).regime = t.regime;
    rows(j).protocol = t.protocol;
end
out.sites = unique({rows.site});
out.evidence = rows;
if ~isempty(site)
    out.evidence = rows(strcmpi(site, {rows.site}));
    if isempty(out.evidence), error('Unknown evidence site: %s', site); end
end
if isempty(activity), return; end
d = jsondecode(fileread(fullfile(root, 'contact.json')));
cases = d.cases;
if iscell(cases), cases = vertcat(cases{:}); end
k = cases(strcmpi(activity, {cases.id}) | strcmpi(activity, {cases.activity}));
if numel(k) ~= 1, error('Unknown or ambiguous knee load case: %s', activity); end
obs = rows(strcmp(k.id, {rows.id}));
assert(numel(obs)==1 && strcmp(obs.unit,'BW') && obs.value==k.bw && ...
    strcmp(a.sources.(obs.source).doi,d.doi), 'Published load mismatch.');
out.load = obs;
out.simulation = rmfield(k, {'base','low','high'});
out.settings = rmfield(d, {'labels','cases'});
out.region = reshape(d.labels,d.dims(1),d.dims(2)).';
out.base_MPa = pressure(k.base, out.region);
out.p05_MPa = pressure(k.low, out.region);
out.p95_MPa = pressure(k.high, out.region);
end

function z = pressure(values, region)
z = reshape(values,size(region,2),size(region,1)).';
z(region==0) = NaN;
end
