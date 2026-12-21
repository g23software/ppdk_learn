// The activity list as the server knows it (#5).
import * as activities from '../repositories/activity.repository.js';

export const listActivities = () => activities.listActivities();
