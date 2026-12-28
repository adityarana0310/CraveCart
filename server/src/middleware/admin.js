import prisma from '../lib/prisma.js';

// Always check the user's ADMIN role directly from the database
export async function requireAdmin(req, res, next) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, role: true },
    });

    if (!user) {
      return res.status(401).json({ error: 'Session user not found.' });
    }

    if (user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Admin access required.' });
    }

    next();
  } catch (err) {
    next(err);
  }
}

