import { Request, Response } from 'express';
import pool from '../config/db';
import { catchAsync } from '../utils/catchAsync';
import { sendSuccessResponse } from '../utils/response';
import { AppError } from '../utils/AppError';
import { StatusCodes } from 'http-status-codes';
import { AuthRequest } from '../middleware/auth.middleware';

export const createIssue = catchAsync(async (req: AuthRequest, res: Response) => {
  const { title, description, type } = req.body;
  const reporter_id = req.user!.id;

  const client = await pool.connect();
  try {
    const result = await client.query(
      `INSERT INTO issues (title, description, type, reporter_id) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [title, description, type, reporter_id]
    );

    sendSuccessResponse(res, StatusCodes.CREATED, 'Issue created successfully', result.rows[0]);
  } finally {
    client.release();
  }
});

export const getIssues = catchAsync(async (req: Request, res: Response) => {
  const { sort = 'newest', type, status } = req.query;

  let queryStr = 'SELECT * FROM issues';
  const queryParams: any[] = [];
  const whereClauses: string[] = [];

  if (type) {
    queryParams.push(type);
    whereClauses.push(`type = $${queryParams.length}`);
  }

  if (status) {
    queryParams.push(status);
    whereClauses.push(`status = $${queryParams.length}`);
  }

  if (whereClauses.length > 0) {
    queryStr += ' WHERE ' + whereClauses.join(' AND ');
  }

  if (sort === 'oldest') {
    queryStr += ' ORDER BY created_at ASC';
  } else {
    queryStr += ' ORDER BY created_at DESC';
  }

  const client = await pool.connect();
  try {
    const issuesResult = await client.query(queryStr, queryParams);
    const issues = issuesResult.rows;

    if (issues.length === 0) {
      sendSuccessResponse(res, StatusCodes.OK, 'Issues retrieved successfully', []);
      return;
    }

    const reporterIds = [...new Set(issues.map(issue => issue.reporter_id))];
    
    // Fetch reporters
    const reportersResult = await client.query(
      `SELECT id, name, role FROM users WHERE id = ANY($1)`,
      [reporterIds]
    );

    const reportersMap = new Map();
    reportersResult.rows.forEach(reporter => {
      reportersMap.set(reporter.id, reporter);
    });

    const formattedIssues = issues.map(issue => {
      const { reporter_id, ...issueData } = issue;
      return {
        ...issueData,
        reporter: reportersMap.get(reporter_id),
      };
    });

    sendSuccessResponse(res, StatusCodes.OK, 'Issues retrieved successfully', formattedIssues);
  } finally {
    client.release();
  }
});

export const getIssue = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const client = await pool.connect();
  try {
    const issueResult = await client.query('SELECT * FROM issues WHERE id = $1', [id]);
    
    if (issueResult.rows.length === 0) {
      throw new AppError('Issue not found', StatusCodes.NOT_FOUND);
    }

    const issue = issueResult.rows[0];

    const reporterResult = await client.query('SELECT id, name, role FROM users WHERE id = $1', [issue.reporter_id]);
    
    const { reporter_id, ...issueData } = issue;
    const responseData = {
      ...issueData,
      reporter: reporterResult.rows[0],
    };

    sendSuccessResponse(res, StatusCodes.OK, 'Issue retrieved successfully', responseData);
  } finally {
    client.release();
  }
});

export const updateIssue = catchAsync(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { title, description, type, status } = req.body;
  const user = req.user!;

  const client = await pool.connect();
  try {
    const issueResult = await client.query('SELECT * FROM issues WHERE id = $1', [id]);
    
    if (issueResult.rows.length === 0) {
      throw new AppError('Issue not found', StatusCodes.NOT_FOUND);
    }

    const issue = issueResult.rows[0];

    if (user.role === 'contributor') {
      if (issue.reporter_id !== user.id) {
        throw new AppError('Forbidden: Cannot update others issue', StatusCodes.FORBIDDEN);
      }
      if (issue.status !== 'open') {
        throw new AppError('Conflict: Cannot edit issue unless it is open', StatusCodes.CONFLICT);
      }
      if (status && status !== issue.status) {
         throw new AppError('Forbidden: Contributor cannot change status', StatusCodes.FORBIDDEN);
      }
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (title) {
      values.push(title);
      updates.push(`title = $${values.length}`);
    }
    if (description) {
      values.push(description);
      updates.push(`description = $${values.length}`);
    }
    if (type) {
      values.push(type);
      updates.push(`type = $${values.length}`);
    }
    if (status && user.role === 'maintainer') {
      values.push(status);
      updates.push(`status = $${values.length}`);
    }

    if (updates.length === 0) {
      sendSuccessResponse(res, StatusCodes.OK, 'No updates provided', issue);
      return;
    }

    values.push(id);
    const updateQuery = `UPDATE issues SET ${updates.join(', ')} WHERE id = $${values.length} RETURNING *`;
    
    const updatedResult = await client.query(updateQuery, values);

    sendSuccessResponse(res, StatusCodes.OK, 'Issue updated successfully', updatedResult.rows[0]);
  } finally {
    client.release();
  }
});

export const deleteIssue = catchAsync(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const client = await pool.connect();
  try {
    const issueResult = await client.query('SELECT * FROM issues WHERE id = $1', [id]);
    
    if (issueResult.rows.length === 0) {
      throw new AppError('Issue not found', StatusCodes.NOT_FOUND);
    }

    await client.query('DELETE FROM issues WHERE id = $1', [id]);

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Issue deleted successfully'
    });
  } finally {
    client.release();
  }
});
