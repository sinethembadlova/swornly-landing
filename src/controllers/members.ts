import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Member from '../models/members';

const requiredFields = ['firstName', 'lastName', 'phone', 'email'] as const;

function hasRequiredMemberFields(body: Record<string, unknown>): boolean {
  return requiredFields.every((field) => {
    const value = body[field];
    return typeof value === 'string' && value.trim().length > 0;
  });
}

export const createMember = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!hasRequiredMemberFields(req.body)) {
      res.status(400).json({
        message: 'First name, last name, phone number and email are required',
      });
      return;
    }

    const { firstName, lastName, phone, email } = req.body;

    const member = await Member.create({
      firstName,
      lastName,
      phone,
      email,
    });

    res.status(201).json(member);
  } catch (error: unknown) {
    console.error('Create member error:', error);
    res.status(500).json({ message: 'Failed to create member' });
  }
};

export const getMembers = async (_req: Request, res: Response): Promise<void> => {
  try {
    const members = await Member.find().sort({ createdAt: -1 });

    res.status(200).json({ members });
  } catch (error: unknown) {
    console.error('Get members error:', error);
    res.status(500).json({ message: 'Failed to get members' });
  }
};

export const getMemberById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { memberId } = req.params;

    if (!mongoose.isValidObjectId(memberId)) {
      res.status(400).json({ message: 'Invalid member id' });
      return;
    }

    const member = await Member.findById(memberId);

    if (!member) {
      res.status(404).json({ message: 'Member not found' });
      return;
    }

    res.status(200).json(member);
  } catch (error: unknown) {
    console.error('Get member error:', error);
    res.status(500).json({ message: 'Failed to get member' });
  }
};

export const updateMember = async (req: Request, res: Response): Promise<void> => {
  try {
    const { memberId } = req.params;

    if (!mongoose.isValidObjectId(memberId)) {
      res.status(400).json({ message: 'Invalid member id' });
      return;
    }

    const updates: Record<string, string> = {};

    for (const field of requiredFields) {
      const value = req.body[field];
      if (value !== undefined) {
        if (typeof value !== 'string' || value.trim().length === 0) {
          res.status(400).json({ message: `${field} must be a non-empty string` });
          return;
        }
        updates[field] = value;
      }
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({
        message: 'Provide at least one member field to update',
      });
      return;
    }

    const member = await Member.findByIdAndUpdate(memberId, updates, {
      new: true,
      runValidators: true,
    });

    if (!member) {
      res.status(404).json({ message: 'Member not found' });
      return;
    }

    res.status(200).json(member);
  } catch (error: unknown) {
    console.error('Update member error:', error);
    res.status(500).json({ message: 'Failed to update member' });
  }
};

export const deleteMember = async (req: Request, res: Response): Promise<void> => {
  try {
    const { memberId } = req.params;

    if (!mongoose.isValidObjectId(memberId)) {
      res.status(400).json({ message: 'Invalid member id' });
      return;
    }

    const member = await Member.findByIdAndDelete(memberId);

    if (!member) {
      res.status(404).json({ message: 'Member not found' });
      return;
    }

    res.status(204).send();
  } catch (error: unknown) {
    console.error('Delete member error:', error);
    res.status(500).json({ message: 'Failed to delete member' });
  }
};
