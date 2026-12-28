// Geometry follows the symbolic knots. All displayed values, including
// the draggable point, are evaluated by the original numeric operators.
export function chart(svg, model, regions, salary, limit, format) {
  const {width:w,height:h} = svg.getBoundingClientRect();
  if (!w) return;
  const left = w < 480 ? 48 : 64, right = w-16, top = 41, bottom = h-30;
  const x = s => left + s / limit * (right-left);
  const nodes = [...new Set([...regions.map(p=>Math.round(p.salary*100)/100).filter(s=>s<limit),limit])]
    .map(s=>({s,v:model.at(s).change.net}));
  const values = nodes.map(p=>p.v);
  const lo = Math.min(0,...values), hi = Math.max(0,...values);
  const size = Math.max(1,hi-lo)/4;
  const base = 10**Math.floor(Math.log10(size));
  const unit = [1,2,2.5,5,10].find(u=>u*base>=size)*base;
  const floor = !hi && !lo ? -1 : Math.floor(lo/unit);
  const ceil = !hi && !lo ? 1 : Math.ceil(hi/unit);
  const y = v => bottom-(v/unit-floor)/(ceil-floor)*(bottom-top);
  const zero = y(0);
  const line = nodes.map(({s,v})=>x(s)+','+y(v)).join(' ');
  const last = model.at(salary).change.net;
  const px = x(salary), py = y(last);
  const flag = Math.min(w-45,Math.max(left,px));
  const labelY = py < top + 12 ? py + 34 : py - 23;
  const grid = [];
  for (let tick=floor; tick<=ceil; tick++) {
    grid.push(`<path d="M${left} ${y(tick*unit)}H${right}" stroke="${tick?'#dce5df':'#9aafa5'}" stroke-dasharray="${tick?'4 4':'none'}"/>
      <text x="${left-8}" y="${y(tick*unit)+4}" text-anchor="end">${format(tick*unit)}</text>`);
  }
  const divisions = w < 480 ? 3 : 6;
  for (let i=0; i<=divisions; i++) {
    const s = i * limit / divisions;
    grid.push(`<text x="${x(s)}" y="${bottom+21}" text-anchor="middle">${s?s/1000+'k':'0'}</text>`);
  }
  svg.innerHTML = `<defs>
    <linearGradient id="gain" x2="0" y2="1"><stop stop-color="#2da37e" stop-opacity=".32"/><stop offset="1" stop-color="#59bf8e" stop-opacity=".05"/></linearGradient>
    <linearGradient id="loss" x2="0" y2="1"><stop stop-color="#e87f52" stop-opacity=".06"/><stop offset="1" stop-color="#df6237" stop-opacity=".28"/></linearGradient>
    <clipPath id="above"><rect width="${w}" height="${zero}"/></clipPath>
    <clipPath id="below"><rect y="${zero}" width="${w}" height="${h-zero}"/></clipPath>
  </defs>${grid.join('')}
  ${['above','below'].map((id,i)=>`<g clip-path="url(#${id})">
    <polygon points="${left},${zero} ${line} ${right},${zero}" fill="url(#${i?'loss':'gain'})"/>
    <polyline points="${line}" fill="none" stroke="${i?'#d46441':'#07835e'}" stroke-width="3" stroke-linejoin="round"/></g>`).join('')}
  <path d="M${px} ${top-8}V${bottom}" stroke="#215345" stroke-dasharray="4 4"/>
  <circle cx="${px}" cy="${py}" r="10" fill="#124d40" opacity=".14"/>
  <circle cx="${px}" cy="${py}" r="6" stroke="white" stroke-width="2.5" fill="#124d40"/>
  <rect x="${flag-43}" y="${labelY-15}" rx="7" width="86" height="26" fill="#124d40"/>
  <text class="marker" x="${flag}" y="${labelY+3}" text-anchor="middle">${format(salary)}</text>`;
  return clientX => Math.round(limit*Math.min(1,Math.max(0,(clientX-svg.getBoundingClientRect().left-left)/(right-left))));
}
