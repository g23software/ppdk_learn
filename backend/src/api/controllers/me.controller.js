import * as rewardService from '../../services/reward.service.js';

export function getRewards(req, res) {
  // The child comes from the verified token, never from the URL or body.
  res.json(rewardService.getRewards(req.user.userId));
}
