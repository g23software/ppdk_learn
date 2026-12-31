import { SKILL_AREAS } from '../../../../shared/contract.js';
import * as admin from '../../services/admin.service.js';
import * as audit from '../../services/audit.service.js';

export const listUsers = (req, res) => res.json(admin.listUsers());
export const createUser = (req, res) => res.status(201).json(admin.createUser(req.user, req.body));
export const updateUser = (req, res) => res.json(admin.updateUser(req.user, req.params.id, req.body));
export const listAudit = (req, res) => res.json(audit.list(req.query));
export const options = (req, res) => res.json({ avatars: admin.AVATARS, categories: SKILL_AREAS, events: audit.EVENTS });
