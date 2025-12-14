import { useState, useEffect } from 'react';
import SlotSymbol from './SlotSymbol'; // Імпортуємо попередній компонент
import { getRandomId } from '../utils/helpers'; // Припустимо, ви винесли цю функцію

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const Reel = ({ index, finalSymbols, isSpinning, stopDelay, winRows, theme, symbolsMap }) => {
  // ... (КОПІЮЙТЕ СЮДИ ВЕСЬ КОД КОМПОНЕНТА REEL З APP.JSX) ...
  // Не забудьте імпортувати SlotSymbol всередині!
  const [strip, setStrip] = useState([0, 1, 2]);
  const [style, setStyle] = useState({});
  const [mode, setMode] = useState('static');
  
  const maxId = symbolsMap ? Object.keys(symbolsMap).length : 12;

  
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

  // ВАЖЛИВО: Замініть використання глобальних змінних на пропси або імпорти

  // ...
};

export default Reel;