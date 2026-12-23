import ActivityIcon from './ActivityIcon.jsx';

export default function ActivityTile({ activity, onSelect }) {
  return (
    <li>
      <button
        type="button"
        className="activity-tile"
        data-activity-id={activity.id}
        data-kind={typeof activity.icon === 'string' ? activity.icon : 'custom'}
        onClick={() => onSelect(activity)}
      >
        <ActivityIcon icon={activity.icon} />
        <span className="tile-title">{activity.title}</span>
      </button>
    </li>
  );
}
