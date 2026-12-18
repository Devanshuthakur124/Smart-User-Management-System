import { evaluatePasswordStrength } from '../utils/validators';

export default function PasswordStrengthMeter({ password = '' }) {
  const { score, label, checks } = evaluatePasswordStrength(password);

  const levelClass =
    score <= 1 ? 'strength-weak' : score === 2 ? 'strength-fair' : score === 3 ? 'strength-good' : 'strength-strong';

  return (
    <div className="strength-meter" aria-live="polite">
      <div className="strength-bars">
        {[1, 2, 3, 4].map((segment) => (
          <div
            key={segment}
            className={`strength-bar ${score >= segment ? levelClass : ''}`}
          />
        ))}
      </div>
      <div className="strength-meta">
        <span>Strength: <strong>{label}</strong></span>
      </div>
      <ul className="strength-checklist">
        <li className={checks.length ? 'met' : ''}>8+ characters</li>
        <li className={checks.upper ? 'met' : ''}>Uppercase letter</li>
        <li className={checks.lower ? 'met' : ''}>Lowercase letter</li>
        <li className={checks.number ? 'met' : ''}>Number</li>
        <li className={checks.special ? 'met' : ''}>Special character</li>
      </ul>
    </div>
  );
}
