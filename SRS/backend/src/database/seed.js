const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const prisma = new PrismaClient();

const hashPassword = async (password) => bcrypt.hash(password, 12);

const seed = async () => {
  console.log('Seeding database...');

  // Clear existing data in correct order (respecting FK constraints)
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.taskComment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();
  console.log('Cleared existing data');

  const hashedPassword = await hashPassword('Admin@123');

  const adminId = uuidv4();
  const managerId = uuidv4();
  const employee1Id = uuidv4();
  const employee2Id = uuidv4();

  const users = [
    {
      id: adminId,
      email: 'admin@taskexpense.com',
      password: hashedPassword,
      firstName: 'System',
      lastName: 'Admin',
      role: 'ADMIN',
      department: 'Management',
      designation: 'Administrator',
      isActive: true,
    },
    {
      id: managerId,
      email: 'manager@taskexpense.com',
      password: hashedPassword,
      firstName: 'John',
      lastName: 'Manager',
      role: 'MANAGER',
      department: 'Engineering',
      designation: 'Project Manager',
      isActive: true,
    },
    {
      id: employee1Id,
      email: 'employee1@taskexpense.com',
      password: hashedPassword,
      firstName: 'Alice',
      lastName: 'Employee',
      role: 'EMPLOYEE',
      department: 'Engineering',
      designation: 'Software Engineer',
      isActive: true,
    },
    {
      id: employee2Id,
      email: 'employee2@taskexpense.com',
      password: hashedPassword,
      firstName: 'Bob',
      lastName: 'Worker',
      role: 'EMPLOYEE',
      department: 'Engineering',
      designation: 'Junior Developer',
      isActive: true,
    },
  ];

  for (const user of users) {
    await prisma.user.create({ data: user });
  }
  console.log('Users seeded');

  const projectId = uuidv4();
  await prisma.project.create({
    data: {
      id: projectId,
      name: 'Task Expense Manager Platform',
      description: 'Internal project management and expense tracking system',
      status: 'ACTIVE',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
      budget: 50000.00,
      managerId: managerId,
      createdBy: adminId,
    },
  });

  const memberData = [
    { id: uuidv4(), projectId, userId: managerId, role: 'LEAD' },
    { id: uuidv4(), projectId, userId: employee1Id, role: 'MEMBER' },
    { id: uuidv4(), projectId, userId: employee2Id, role: 'MEMBER' },
  ];
  for (const member of memberData) {
    await prisma.projectMember.create({ data: member });
  }
  console.log('Projects seeded');

  const tasks = [
    {
      id: uuidv4(),
      title: 'Setup authentication system',
      description: 'Implement JWT-based authentication with refresh tokens',
      status: 'COMPLETED',
      priority: 'HIGH',
      projectId,
      assigneeId: employee1Id,
      createdBy: managerId,
    },
    {
      id: uuidv4(),
      title: 'Design dashboard UI',
      description: 'Create responsive dashboard with charts and metrics',
      status: 'IN_PROGRESS',
      priority: 'MEDIUM',
      projectId,
      assigneeId: employee2Id,
      createdBy: managerId,
    },
    {
      id: uuidv4(),
      title: 'Implement expense approval workflow',
      description: 'Build the expense approval and rejection flow with notifications',
      status: 'TODO',
      priority: 'HIGH',
      projectId,
      assigneeId: employee1Id,
      createdBy: managerId,
    },
  ];

  for (const task of tasks) {
    await prisma.task.upsert({
      where: { id: task.id },
      update: task,
      create: task,
    });
  }
  console.log('Tasks seeded');

  const expenseId = uuidv4();
  await prisma.expense.create({
    data: {
      id: expenseId,
      title: 'Office supplies purchase',
      description: 'Monthly office supplies from Amazon',
      amount: 250.75,
      category: 'OFFICE_SUPPLIES',
      status: 'PENDING',
      expenseDate: new Date('2024-03-15'),
      projectId,
      userId: employee1Id,
      createdBy: employee1Id,
    },
  });

  await prisma.expense.create({
    data: {
      id: uuidv4(),
      title: 'Business travel - Client meeting',
      description: 'Round trip taxi fare to client location',
      amount: 85.00,
      category: 'TRAVEL',
      status: 'APPROVED',
      expenseDate: new Date('2024-03-10'),
      projectId,
      userId: employee2Id,
      approvedBy: managerId,
      approvedAt: new Date('2024-03-11'),
      createdBy: employee2Id,
    },
  });
  console.log('Expenses seeded');

  console.log('Seeding completed!');
  console.log('');
  console.log('Login Credentials:');
  console.log('  Admin:    admin@taskexpense.com / Admin@123');
  console.log('  Manager:  manager@taskexpense.com / Admin@123');
  console.log('  Employee: employee1@taskexpense.com / Admin@123');
  console.log('  Employee: employee2@taskexpense.com / Admin@123');
};

seed()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
