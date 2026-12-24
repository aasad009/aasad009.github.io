// CC0-1.0. Local text encoder + autoregressive GRU tool decoder.
window.loadPlanner = async function loadPlanner(root = '/assets/atlas/v1/') {
  const read = async name => {
    const response = await fetch(root + name);
    if (!response.ok) throw Error('Cannot read ' + name);
    return response;
  };
  const [m, bytes] = await Promise.all([read('planner.json').then(r => r.json()),
    read('planner.bin').then(r => r.arrayBuffer())]);
  const w = new Float32Array(bytes), d = m.hidden, offset = k => m.weights[k][0];
  if (w.length !== offset('head.bias') + m.symbols.length) throw Error('Incorrect planner weight size');
  const sigmoid = v => 1 / (1 + Math.exp(-v));
  function affine(name, x, n) {
    const b = offset(name + '.bias'), a = offset(name + '.weight');
    return Float64Array.from({length:n}, (_, i) => {
      let v = w[b+i];
      for (let j=0;j<d;j++) v += w[a+i*d+j]*x[j];
      return v;
    });
  }
  function gate(kind, vector) {
    const b = offset('gru.bias_'+kind), a = offset('gru.weight_'+kind);
    return Float64Array.from({length:3*d}, (_,i) => {
      let v = w[b+i];
      for (let j=0;j<d;j++) v += w[a+i*d+j]*vector[j];
      return v;
    });
  }
  return function plan(prompt) {
    const text = String(prompt).slice(0,1000).normalize('NFKC').toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک');
    const ids = new Set();
    for (let word of text.match(/[a-z\u0621-\u063a\u0641-\u064a\u067e\u0686\u0698\u06a9\u06af\u06cc]+/g)||[]) {
      ids.add(m.vocab['w:'+word]);
      word='^'+word+'$';
      for (let j=0;j<word.length-2;j++) ids.add(m.vocab[word.slice(j,j+3)]);
    }
    ids.delete(undefined);
    const reject = () => ({intent:'unknown',tokens:m.plans.unknown.slice(),confidence:0});
    if (!ids.size) return reject();
    const h = new Float64Array(d);
    for (const id of ids) for(let j=0;j<d;j++) h[j]+=w[offset('words.weight')+id*d+j];
    for(let j=0;j<d;j++) h[j]=Math.tanh(h[j]/Math.sqrt(ids.size));
    const tokens=[];
    let token=0, confidence=1;
    for (let step=0;step<4;step++) {
      const start=offset('token.weight')+token*d;
      const a=gate('ih',w.subarray(start,start+d)), b=gate('hh',h);
      for (let j=0;j<d;j++) {
        const r=sigmoid(a[j]+b[j]), z=sigmoid(a[j+d]+b[j+d]);
        const n=Math.tanh(a[j+2*d]+r*b[j+2*d]);
        h[j]=(1-z)*n+z*h[j];
      }
      const logits=affine('head',h,m.symbols.length);
      const max=Math.max(...logits);
      token=logits.indexOf(max);
      confidence/=logits.reduce((sum,v)=>sum+Math.exp(v-max),0);
      if (token===1) {
        const intent=Object.keys(m.plans).find(k=>m.plans[k].join(' ')==tokens.join(' '));
        if (intent && confidence>=m.threshold) return {intent,tokens,confidence};
        return reject();
      }
      tokens.push(m.symbols[token]);
    }
    return reject();
  };
};
