import Avatar from './Avatar.jsx';
import { avatarLabel, avatarTone } from './avatarTone.js';

export default function ProfilePicker({ profiles, onSelect, disabled }) {
  return (
    <div className="profile-grid" role="group" aria-label="Children">
      {profiles.map((profile) => {
        const tone = avatarTone(profile.avatar);
        return (
          <button
            key={profile.id}
            type="button"
            className={`profile-button profile-${tone}`}
            onClick={() => onSelect(profile)}
            disabled={disabled}
            aria-label={`${profile.name}, ${avatarLabel(profile.avatar)}`}
          >
            <Avatar avatar={tone} />
            <span className="profile-name">{profile.name}</span>
          </button>
        );
      })}
    </div>
  );
}
