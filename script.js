// Mini exchange demo JavaScript
(function(){
  const pairs = {
    "BTC/USD": { price: 42000, change: 0 },
    "ETH/USD": { price: 3100, change: 0 },
    "LTC/USD": { price: 150, change: 0 }
  };

  // default balances
  const defaultBalances = { USD: 10000, BTC: 0.5, ETH: 2, LTC: 10 };

  function $(sel){ return document.querySelector(sel); }
  function $all(sel){ return Array.from(document.querySelectorAll(sel)); }

  function loadBalances(){
    const raw = localStorage.getItem('demo_balances');
    if(raw) return JSON.parse(raw);
    localStorage.setItem('demo_balances', JSON.stringify(defaultBalances));
    return Object.assign({}, defaultBalances);
  }

  function saveBalances(b){ localStorage.setItem('demo_balances', JSON.stringify(b)); }

  let balances = loadBalances();

  function renderBalances(){
    const ul = $('#balances');
    ul.innerHTML = '';
    Object.keys(balances).forEach(k => {
      const li = document.createElement('li');
      li.textContent = k;
      const v = document.createElement('span');
      v.textContent = (typeof balances[k] === 'number') ? Number(balances[k]).toLocaleString(undefined,{maximumFractionDigits:8}) : balances[k];
      li.appendChild(v);
      ul.appendChild(li);
    });
  }

  function renderMarkets(){
    const tbody = document.querySelector('#markets-table tbody');
    tbody.innerHTML = '';
    Object.keys(pairs).forEach(pair => {
      const p = pairs[pair];
      const tr = document.createElement('tr');
      const pairTd = document.createElement('td'); pairTd.textContent = pair;
      const priceTd = document.createElement('td'); priceTd.textContent = `$${p.price.toLocaleString(undefined,{maximumFractionDigits:2})}`;
      const changeTd = document.createElement('td'); changeTd.textContent = `${p.change >=0 ? '+' : ''}${p.change.toFixed(2)}%`;
      changeTd.style.color = p.change>=0 ? '#7bed9f' : '#ff6b6b';
      tr.appendChild(pairTd); tr.appendChild(priceTd); tr.appendChild(changeTd);
      tbody.appendChild(tr);
    });
    // set default price field
    const sel = $('#pair');
    const cur = sel.value || 'BTC/USD';
    $('#price').value = pairs[cur].price.toFixed(2);
  }

  // simulate price updates
  function simulatePrices(){
    Object.keys(pairs).forEach(pair => {
      const p = pairs[pair];
      // random small change
      const rand = (Math.random()-0.5) * 0.006; // up to ±0.3%
      const old = p.price;
      p.price = Math.max(0.01, p.price * (1 + rand));
      p.change = ((p.price - old) / old) * 100;
    });
    renderMarkets();
  }

  // order history
  const history = [];

  function addHistory(item){
    history.unshift(item);
    const ul = $('#order-history');
    const li = document.createElement('li');
    const when = new Date().toLocaleTimeString();
    li.textContent = `[${when}] ${item.side.toUpperCase()} ${item.pair} ${item.amount} @ $${Number(item.price).toFixed(2)} => ${item.ok ? 'FILLED' : 'REJECTED: '+item.reason}`;
    ul.prepend(li);
  }

  // trade handling
  function placeOrder(ev){
    ev.preventDefault();
    const form = ev.target;
    const pair = form.pair.value;
    const side = form.side.value;
    const amount = Number(form.amount.value);
    const price = Number(form.price.value) || pairs[pair].price;
    const base = pair.split('/')[0];
    const quote = pair.split('/')[1];

    const total = amount * price;
    const resultEl = $('#order-result');
    resultEl.textContent = '';

    const order = { pair, side, amount, price, ok:false };

    if(amount <= 0 || !isFinite(amount)){
      order.reason = 'Invalid amount'; addHistory(order); resultEl.textContent = 'Invalid amount'; return;
    }

    if(side === 'buy'){
      if(balances[quote] >= total){
        balances[quote] -= total;
        balances[base] = (balances[base] || 0) + amount;
        order.ok = true;
        resultEl.textContent = `Bought ${amount} ${base} for $${total.toFixed(2)}`;
      } else {
        order.reason = 'Insufficient quote balance';
        resultEl.textContent = 'Insufficient funds (quote)';
      }
    } else {
      // sell
      if((balances[base] || 0) >= amount){
        balances[base] -= amount;
        balances[quote] = (balances[quote] || 0) + total;
        order.ok = true;
        resultEl.textContent = `Sold ${amount} ${base} for $${total.toFixed(2)}`;
      } else {
        order.reason = 'Insufficient base balance';
        resultEl.textContent = 'Insufficient funds (base)';
      }
    }

    saveBalances(balances);
    renderBalances();
    addHistory(order);
  }

  // wire up form and pair selection
  function init(){
    renderBalances();
    renderMarkets();
    $('#trade-form').addEventListener('submit', placeOrder);
    $('#pair').addEventListener('change', e => {
      const p = e.target.value; $('#price').value = pairs[p].price.toFixed(2);
    });

    // update price input when table updates (every tick)
    setInterval(simulatePrices, 2000);

    // also update visible price input every second to reflect latest price for the selected pair
    setInterval(()=>{
      const cur = $('#pair').value; $('#price').value = pairs[cur].price.toFixed(2);
    }, 1000);
  }

  document.addEventListener('DOMContentLoaded', init);

})();
