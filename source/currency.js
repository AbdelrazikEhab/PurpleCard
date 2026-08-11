// Purple Cards — global currency system (USD base) + Riyal glyph
const PC_RATE = 3.75; // 1 USD = 3.75 SAR (kept for back-compat helpers)

// active display currencies (rate = amount of currency per 1 USD)
const PC_CURRENCIES = {
  sar: { code: 'SAR', rate: 3.75,  name: 'Saudi Riyal',   name_ar: 'ريال سعودي' },
  usd: { code: 'USD', rate: 1,     name: 'US Dollar',     name_ar: 'دولار أمريكي' },
  kwd: { code: 'KWD', rate: 0.307, name: 'Kuwaiti Dinar', name_ar: 'دينار كويتي' },
};

// native value (in item's stored `cur`) → USD base
const pcToUSD = (v, cur) => (cur === 'SAR' ? v / PC_RATE : v);
// trim a number to ≤2 decimals, drop trailing zeros (37.50→37.5, 18.75→18.75, 375.00→375)
const pcNum = (n) => {
  const r = Math.round(n * 100) / 100;
  const s = Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/0$/, '');
  const [int, dec] = s.split('.');
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (dec ? '.' + dec : '');
};

const CurrencyContext = React.createContext({ currency: 'sar', setCurrency: () => {}, rate: PC_RATE });
const useCurrency = () => React.useContext(CurrencyContext);

// The official Saudi Riyal symbol — rendered as a mask so it inherits text color
function Riyal({ className = '' }) {
  return <span className={"pc-riyal " + className} role="img" aria-label="Saudi Riyal"></span>;
}

// <Money value cur /> — `value` is in `cur` ('$' default or 'SAR'); displays in the active currency
function Money({ value, cur = '$' }) {
  const { currency } = useCurrency();
  const usd = cur === 'SAR' ? value / PC_RATE : value;
  const c = PC_CURRENCIES[currency] || PC_CURRENCIES.usd;
  const num = pcNum(usd * c.rate);
  if (currency === 'sar') return <span className="pc-money"><Riyal/>{num}</span>;
  if (currency === 'kwd') return <span className="pc-money">{num + ' KD'}</span>;
  return <span className="pc-money">{'$' + num}</span>;
}

Object.assign(window, { PC_RATE, PC_CURRENCIES, pcToUSD, pcNum, CurrencyContext, useCurrency, Riyal, Money });
