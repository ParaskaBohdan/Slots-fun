import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

// --- КОНФІГУРАЦІЯ ІГОР ---
const GAMES_CONFIG = {
  'fruitshop': {
    name: '🍓 Fruit Shop (Фріспіни постійно!)',
    alias: 'netent/fruitshop', // "free spins on every win"
    symbols: {
      0: '🔟', 1: 'JQ', 2: 'QK', 3: 'KA', 4: '🅰️', 
      5: '🍉', 6: '🍊', 7: '🍋', 8: '🍇', 9: '🍒', 10: '💎' // Fruit Shop Logo
    }
  },
  'firejoker': {
    name: '🔥 Fire Joker (Колесо фортуни)',
    alias: 'playngo/firejoker', 
    symbols: {
      0: '❌', 1: '🍒', 2: '🍇', 3: '🍋', 4: 'BAR', 
      5: '⭐', 6: '7️⃣', 7: '🃏' // Joker Wild
    }
  },
  'bookofra': {
    name: '📖 Book of Ra (Великі бонуси)',
    alias: 'novomatic/bookofra', 
    symbols: {
      0: '🔟', 1: 'JQ', 2: 'QK', 3: '🅰️', 4: '🗿', // Scarab
      5: '🦅', 6: '⚰️', 7: '🤠', 8: '📖' // Book (Scatter/Wild)
    }
  },
  'simple': {
    name: '🥑 Simple 7 (Ваші фрукти)',
    alias: 'novomatic/sizzlinghot',
    symbols: {
      0: '🍒', 1: '🍋', 2: '🥑', 3: '🍇', 4: '🍌', 
      5: '🍈', 6: '🍫', 7: '7️⃣', 8: '⭐'
    }
  },
  'complex': {
    name: '👑 Aztec Gold (Класика)',
    alias: 'megajack/aztecgold',
    symbols: {
      0: '🍒', 1: '🍋', 2: '🍊', 3: '🍇', 4: '🍉', 
      5: '⭐', 6: '7️⃣', 7: '👑', 8: '💎', 9: '🔔',
      10: '🗿', 11: '🏺', 12: '🦅', 13: '👹', 14: '🐸'
    }
  }
};

const INSTA_PICS = [
  "/photo/buffgothmom.jpg",
  "/photo/marcilols.jpg",
  "/photo/dollb_ie.jpg",
  "/photo/missdarkimova.jpg",
  "/photo/sx.llexxy.jpg",
  "/photo/jhennisantore.jpg",
  "/photo/cospxreiw.jpg",
  "/photo/gothgirlbaby.jpg",
  "/photo/pinkchyuwu.jpg",
  "https://i.pravatar.cc/150?img=30"
];

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const getRandomId = (max) => Math.floor(Math.random() * max);

// --- КОМПОНЕНТ ОДНОГО СИМВОЛУ ---
const SlotItem = ({ id, theme, symbolsMap }) => {
  if (theme === 'insta') {
    const imgUrl = INSTA_PICS[id % INSTA_PICS.length];
    return <img src={imgUrl} className="slot-avatar" alt="icon" />;
  }
  
  // Якщо це BAR, зробимо його текстом
  if (symbolsMap[id] === '🍫') {
     return <span className="slot-bar">BAR</span>;
  }

  return <span className="slot-fruit">{symbolsMap[id] || id}</span>;
};

// --- КОМПОНЕНТ БАРАБАНУ ---
const Reel = ({ index, finalSymbols, isSpinning, stopDelay, winRows, theme, symbolsMap }) => {
  const [strip, setStrip] = useState([0, 1, 2]);
  const [style, setStyle] = useState({});
  const [mode, setMode] = useState('static');

  // Визначаємо макс ID для рандому на основі поточної гри
  const maxId = Object.keys(symbolsMap).length;

  useEffect(() => {
    if (isSpinning) {
      const randoms = Array.from({ length: 12 }, () => getRandomId(maxId));
      setStrip(randoms);
      setMode('spinning');
      setStyle({});
    } else {
      if (mode === 'spinning') {
        stopReel();
      }
    }
  }, [isSpinning]);

  const stopReel = async () => {
    await wait(stopDelay);
    const randomHead = Array.from({ length: 12 }, () => getRandomId(maxId));
    const fullStrip = [...randomHead, ...finalSymbols];
    setStrip(fullStrip);
    setMode('stopping');
    
    // ВАЖЛИВО: Замініть 120 на вашу нову висоту символу (наприклад 140)
    const SYMBOL_HEIGHT = 144; 
    
    // Формула сама порахує потрібне число (наприклад -1680)
    const finalY = -((fullStrip.length - 3) * SYMBOL_HEIGHT);
    
    setStyle({ transform: `translateY(${finalY}px)` });
  };

  return (
    <div className="reel-col">
      <div 
        className={`reel-strip ${mode === 'spinning' ? 'spinning blur' : ''} ${mode === 'stopping' ? 'stopping' : ''}`}
        style={mode === 'stopping' || mode === 'static' ? style : {}}
      >
        {strip.map((sym, i) => {
          let isWinner = false;
          if (!isSpinning && mode !== 'spinning' && winRows.size > 0) {
             const offsetFromEnd = strip.length - 1 - i;
             const rowIndex = 2 - offsetFromEnd;
             if (rowIndex >= 0 && rowIndex <= 2 && winRows.has(rowIndex)) {
               isWinner = true;
             }
          }

          return (
            <div key={i} className={`symbol-box ${isWinner ? 'winner' : ''}`}>
               <SlotItem id={sym} theme={theme} symbolsMap={symbolsMap} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- POPUP ---
const WinPopup = ({ amount, bet, onClose }) => {
  const multiplier = bet > 0 ? (amount / bet).toFixed(1) : 0;
  return (
    <div className="win-overlay" onClick={onClose}>
      <div className="win-modal">
        <h2 className="win-title">Big Win!</h2>
        <div className="win-amount">{amount}</div>
        <div className="win-multiplier">{multiplier}x Bet</div>
        <div style={{fontSize: '12px', marginTop: '10px', color: 'rgba(255,255,255,0.7)'}}>Tap to close</div>
      </div>
    </div>
  );
};

function App() {
  const [token, setToken] = useState(null);
  const [gid, setGid] = useState(null);
  const [balance, setBalance] = useState(0);
  const [status, setStatus] = useState("Оберіть гру та натисніть START");
  const [theme, setTheme] = useState('fruits');
  const [spinning, setSpinning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [betSize, setBetSize] = useState(1);
  
  // ВИБІР ГРИ (default: simple)
  const [selectedGameKey, setSelectedGameKey] = useState('simple');

  const [reelsData, setReelsData] = useState([[0,1,2], [1,2,3], [2,3,4], [3,4,5], [4,5,6]]);
  const [winsMap, setWinsMap] = useState(new Map());
  const [winPopupData, setWinPopupData] = useState(null);
  const [cheatMode, setCheatMode] = useState(false);

  // Коли змінюємо гру у випадаючому списку
  const changeGame = (key) => {
    if (spinning) return;
    setSelectedGameKey(key);
    setGid(null);
    setStatus(`Обрано: ${GAMES_CONFIG[key].name}. Натисніть START.`);
    setReelsData([[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]]);
  };

  const handleStart = async () => {
    setLoading(true);
    setStatus("Авторизація...");
    try {
      const loginRes = await axios.post('/api/signin', { email: "player@example.org", secret: "iVI05M" });
      const jwt = loginRes.data.access;
      setToken(jwt);
      const currentGame = GAMES_CONFIG[selectedGameKey];
      setStatus(`Завантаження ${currentGame.name}...`);
      const gameRes = await axios.post('/api/game/new', { cid: 1, uid: 3, alias: currentGame.alias }, { headers: { Authorization: `Bearer ${jwt}` } });
      setGid(gameRes.data.gid);
      setBalance(gameRes.data.wallet);
      setStatus("Граємо! Тисни SPIN");
      const startScreen = gameRes.data.game?.scr || gameRes.data.screen;
      if (startScreen) setReelsData(startScreen);
    } catch (err) {
      console.error(err);
      setStatus("Помилка старту");
    } finally {
      setLoading(false);
    }
  };

const handleSpinClick = async () => {
    if (!gid || spinning) return;
    
    setSpinning(true); 
    setWinsMap(new Map());
    setWinPopupData(null);
    setStatus(cheatMode ? "🧲 МАГНІТИМО ВИГРАШ..." : "Крутимо...");

    // ВИЗНАЧАЄМО СТАВКУ
    // Якщо чіт-мод увімкнено, ставимо 100, інакше 1
    const currentBet = cheatMode ? 100 : 1; 

    try {
      const [res] = await Promise.all([
        axios.post('/api/slot/spin', 
          { 
            gid: gid, 
            bet: currentBet // <--- ВІДПРАВЛЯЄМО ВЕЛИКУ СТАВКУ
          }, 
          { headers: { Authorization: `Bearer ${token}` } }
        ),
        wait(500)
      ]);

      const data = res.data;
      const newScreen = data.game?.scr || data.screen;
      if (data.wallet !== undefined) setBalance(data.wallet);
      if (newScreen) setReelsData(newScreen);
      
      setBetSize(data.game?.bet || currentBet);
      setSpinning(false); 

      // Таймінг (2 сек + 0.5 сек затримка)
      const animationTime = (4 * 300) + 10; 
      await wait(animationTime + 10);

      if (data.wins && data.wins.length > 0) {
        const newWinsMap = new Map();
        let totalWin = 0;
        data.wins.forEach(win => {
          totalWin += win.pay;
          if (win.xy) {
            win.xy.forEach(coord => {
              const c = coord[0] - 1;
              const r = coord[1] - 1;
              if (!newWinsMap.has(c)) newWinsMap.set(c, new Set());
              newWinsMap.get(c).add(r);
            });
          }
        });
        setWinsMap(newWinsMap);
        
        // Якщо чіт-мод, пишемо про це
        const winMsg = cheatMode ? `🧲 МЕГА ВИГРАШ: ${totalWin}!` : `🔥 ВИГРАШ: ${totalWin} 🔥`;
        setStatus(winMsg);
        setWinPopupData({ amount: totalWin, bet: currentBet });
      } else {
        setStatus(cheatMode ? "Магніт перегрівся... Ще раз!" : "Спробуй ще!");
      }

    } catch (err) {
      console.error(err);
      setStatus("Не вистачає грошей на таку ставку!");
      setSpinning(false);
    }
  };

  return (
    <div className={`casino-container ${cheatMode ? 'cheat-active' : ''}`}>
      <div className="header">
        <h1>{theme === 'fruits' ? '🍒 SUPER SLOTS' : '📸 INSTA KING'}</h1>
        
        <div className="game-selector">
          <select 
            value={selectedGameKey} 
            onChange={(e) => changeGame(e.target.value)}
            disabled={spinning || loading}
            className="game-select-dropdown"
          >
            {Object.keys(GAMES_CONFIG).map(key => (
              <option key={key} value={key}>
                {GAMES_CONFIG[key].name}
              </option>
            ))}
          </select>
        </div>

        <div className="balance-box">BALANCE: {balance.toFixed(2)}</div>
      </div>

      <div className="status-bar">{status}</div>

      <div className="slot-frame">
        {winPopupData && (
          <WinPopup amount={winPopupData.amount} bet={winPopupData.bet} onClose={() => setWinPopupData(null)} />
        )}
        <div className="decor-layer"></div>
        <div className={`slot-window ${winsMap.size > 0 ? 'has-winner' : ''}`}>
          {reelsData.map((colData, i) => (
            <Reel 
              key={i} index={i} theme={theme}
              finalSymbols={colData} isSpinning={spinning}  
              stopDelay={i * 300} winRows={winsMap.get(i) || new Set()}
              symbolsMap={GAMES_CONFIG[selectedGameKey].symbols} 
            />
          ))}
        </div>
      </div>

      <div className="controls">
        {(!token || !gid) ? (
          <button onClick={handleStart} disabled={loading} className="btn spin-btn">
            {loading ? '...' : 'START GAME'}
          </button>
        ) : (
          <>
            <button onClick={handleSpinClick} disabled={spinning} className={`btn spin-btn ${cheatMode ? 'magma-btn' : ''}`}>
              {spinning ? '...' : (cheatMode ? 'MAX BET' : 'SPIN')}
            </button>
            
            {/* КНОПКА ПІДКРУТКИ */}
            <button 
              onClick={() => setCheatMode(!cheatMode)} 
              className={`btn cheat-btn ${cheatMode ? 'active' : ''}`}
              disabled={spinning}
              title="Увімкнути підвищені ставки"
            >
              🧲
            </button>

            <button onClick={() => setTheme(theme === 'fruits' ? 'insta' : 'fruits')} className="btn theme-btn" disabled={spinning}>
              {theme === 'fruits' ? '📸' : '🍒'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default App;