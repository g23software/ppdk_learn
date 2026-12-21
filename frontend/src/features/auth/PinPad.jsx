import ChildIcon from './ChildIcon.jsx';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export const PIN_LENGTH = 4;

export default function PinPad({ filled, onDigit, onDelete, onClear, disabled }) {
  return (
    <div className="pin-pad">
      <div className="pin-dots" aria-hidden="true">
        {Array.from({ length: PIN_LENGTH }, (_, index) => (
          <span key={index} className={index < filled ? 'pin-dot filled' : 'pin-dot'} />
        ))}
      </div>
      <p className="visually-hidden" aria-live="polite">
        {filled} of {PIN_LENGTH} numbers entered
      </p>
      <div className="pin-grid" role="group" aria-label="PIN keys">
        {KEYS.map((digit) => (
          <button
            key={digit}
            type="button"
            className="pin-key"
            onClick={() => onDigit(digit)}
            disabled={disabled}
            aria-label={`Number ${digit}`}
          >
            {digit}
          </button>
        ))}
        <button type="button" className="pin-key pin-tool" onClick={onClear}
          disabled={disabled || filled === 0} aria-label="Clear all numbers">
          <ChildIcon name="clear" />
          <span>Clear</span>
        </button>
        <button type="button" className="pin-key" onClick={() => onDigit('0')}
          disabled={disabled} aria-label="Number 0">
          0
        </button>
        <button type="button" className="pin-key pin-tool" onClick={onDelete}
          disabled={disabled || filled === 0} aria-label="Delete last number">
          <ChildIcon name="delete" />
          <span>Undo</span>
        </button>
      </div>
    </div>
  );
}