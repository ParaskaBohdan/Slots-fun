import { FRUITS, INSTA_PICS } from '../config/gameConfig';

const SlotSymbol = ({ id, theme, symbolsMap }) => {
  if (theme === 'insta') {
    const imgUrl = INSTA_PICS[id % INSTA_PICS.length];
    return <img src={imgUrl} className="slot-avatar" alt="icon" />;
  }
  
  // Перевірка на BAR
  if (symbolsMap && symbolsMap[id] === '🍫') {
     return <span className="slot-bar">BAR</span>;
  }

  // Якщо symbolsMap передано - беремо з нього, інакше з дефолтних фруктів
  const symbolChar = symbolsMap ? symbolsMap[id] : FRUITS[id];
  return <span className="slot-fruit">{symbolChar || id}</span>;
};

export default SlotSymbol;