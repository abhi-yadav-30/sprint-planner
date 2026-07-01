import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../utils/password.js';
import { UserRole, ProjectStatus, SprintStatus, TaskStatus, Priority, Complexity } from '../types/shared.js';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Database with realistic Agile data...');

  // 1. Clean existing records
  await prisma.sprintReport.deleteMany({});
  await prisma.estimation.deleteMany({});
  await prisma.priorityScore.deleteMany({});
  await prisma.taskDependency.deleteMany({});
  await prisma.task.deleteMany({});
  await prisma.velocityHistory.deleteMany({});
  await prisma.sprint.deleteMany({});
  await prisma.project.deleteMany({});
  await prisma.teamMember.deleteMany({});
  await prisma.team.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Create Users
  const passwordHash = await hashPassword('password123');

  const scrumMaster = await prisma.user.create({
    data: {
      email: 'scrummaster@company.com',
      name: 'Alice Johnson',
      password: passwordHash,
      role: UserRole.SCRUM_MASTER as any,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'
    }
  });

  const productOwner = await prisma.user.create({
    data: {
      email: 'productowner@company.com',
      name: 'Bob Smith',
      password: passwordHash,
      role: UserRole.PRODUCT_OWNER as any,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
    }
  });

  const developer1 = await prisma.user.create({
    data: {
      email: 'dev1@company.com',
      name: 'Charlie Brown',
      password: passwordHash,
      role: UserRole.DEVELOPER as any,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150'
    }
  });

  const developer2 = await prisma.user.create({
    data: {
      email: 'dev2@company.com',
      name: 'Diana Prince',
      password: passwordHash,
      role: UserRole.DEVELOPER as any,
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150'
    }
  });

  console.log('Users created.');

  // 3. Create Team
  const team = await prisma.team.create({
    data: {
      name: 'Alpha AI Team',
      description: 'Core developer engineering team focused on predictive AI features.'
    }
  });

  // Assign Team Members
  await prisma.teamMember.createMany({
    data: [
      { userId: scrumMaster.id, teamId: team.id, role: 'Scrum Master' },
      { userId: productOwner.id, teamId: team.id, role: 'Product Owner' },
      { userId: developer1.id, teamId: team.id, role: 'Senior Developer' },
      { userId: developer2.id, teamId: team.id, role: 'Developer' }
    ]
  });

  console.log('Teams and members configured.');

  // 4. Create Project
  const project = await prisma.project.create({
    data: {
      name: 'AI Sprint Planning Assistant Project',
      description: 'A premium full-stack dashboard tool maximizing Agile team capacity velocity.',
      teamId: team.id,
      status: ProjectStatus.ACTIVE as any,
      defaultSprintDuration: 14,
      weightImportance: 0.35,
      weightUrgency: 0.30,
      weightTimeCriticality: 0.20,
      weightEffort: 0.15
    }
  });

  console.log('Projects created.');

  // 5. Create Completed Sprints (to provide rich velocity prediction history)
  const completedSprints = [];
  const sprintNames = [
    'Kickoff & Foundation Sprint 1',
    'Core Database & APIs Sprint 2',
    'AI Estimation Model Setup Sprint 3',
    'Backlog Analytics Spark Sprint 4',
    'User Experience Optimization Sprint 5',
    'System Hardening & Release Sprint 6'
  ];

  const historicalVelocities = [24, 28, 30, 26, 32, 34];
  const historicalPlanned = [26, 30, 32, 32, 34, 35];

  for (let i = 0; i < sprintNames.length; i++) {
    const startOffset = -14 * (sprintNames.length - i);
    const endOffset = startOffset + 14;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() + startOffset);
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + endOffset);

    const spr = await prisma.sprint.create({
      data: {
        projectId: project.id,
        name: sprintNames[i],
        goal: `Complete deliverables outlined in ${sprintNames[i]} milestone.`,
        startDate,
        endDate,
        status: SprintStatus.COMPLETED as any,
        capacityHours: 120,
        velocity: historicalVelocities[i]
      }
    });

    completedSprints.push(spr);

    // Save Velocity History record
    const compRate = historicalVelocities[i] / historicalPlanned[i];
    await prisma.velocityHistory.create({
      data: {
        sprintId: spr.id,
        projectId: project.id,
        plannedPoints: historicalPlanned[i],
        completedPoints: historicalVelocities[i],
        completionRate: compRate,
        teamSize: 4,
        sprintDuration: 14
      }
    });

    // Save Sprint Report record
    await prisma.sprintReport.create({
      data: {
        sprintId: spr.id,
        totalTasks: 10,
        completedTasks: Math.round(10 * compRate),
        totalPoints: historicalPlanned[i],
        completedPoints: historicalVelocities[i],
        velocityAchieved: historicalVelocities[i],
        capacityUtilization: 85.0,
        estimationAccuracy: 88.0
      }
    });
  }

  console.log('Sprint histories seeded.');

  // 6. Create Active Sprint
  const activeStartDate = new Date();
  activeStartDate.setDate(activeStartDate.getDate() - 3);
  const activeEndDate = new Date();
  activeEndDate.setDate(activeEndDate.getDate() + 11);

  const activeSprint = await prisma.sprint.create({
    data: {
      projectId: project.id,
      name: 'AI Active Optimization Sprint 7',
      goal: 'Integrate the TensorFlow.js predictive modules with the dashboard views.',
      startDate: activeStartDate,
      endDate: activeEndDate,
      status: SprintStatus.ACTIVE as any,
      capacityHours: 120
    }
  });

  // 7. Create Backlog/Planning Sprints
  const planningSprint = await prisma.sprint.create({
    data: {
      projectId: project.id,
      name: 'Future Enhancements Sprint 8',
      goal: 'Explore ML-based time-series velocity improvements.',
      status: SprintStatus.PLANNING as any,
      capacityHours: 120
    }
  });

  console.log('Active and planning sprints configured.');

  // 8. Create Tasks in Sprints and Backlog
  const taskData = [
    // Completed Tasks (Sprint 6)
    {
      title: 'Design and draft Prisma database schemas',
      desc: 'Formulate core relationships between Projects, Sprints, Tasks, and AI tables.',
      pts: 3,
      comp: Complexity.S,
      prio: Priority.HIGH,
      status: TaskStatus.DONE,
      sprintId: completedSprints[5].id,
      actual: 12
    },
    {
      title: 'Setup JWT authentication & route protection middlewares',
      desc: 'Secure backend using secure JSON Web Tokens and role validation checks.',
      pts: 5,
      comp: Complexity.M,
      prio: Priority.CRITICAL,
      status: TaskStatus.DONE,
      sprintId: completedSprints[5].id,
      actual: 18
    },
    {
      title: 'Implement projects CRUD services and repositories',
      desc: 'Build project containers and teams assignment logic.',
      pts: 2,
      comp: Complexity.S,
      prio: Priority.MEDIUM,
      status: TaskStatus.DONE,
      sprintId: completedSprints[5].id,
      actual: 8
    },

    // Active Sprint Tasks
    {
      title: 'Build TFJS neural network effort estimation engine',
      desc: 'Implement a real three-layer Sequential model to predict hours using task parameters.',
      pts: 5,
      comp: Complexity.L,
      prio: Priority.CRITICAL,
      status: TaskStatus.IN_PROGRESS,
      sprintId: activeSprint.id,
      assigneeId: developer1.id
    },
    {
      title: 'Implement genetic algorithm sprint capacity optimizer',
      desc: 'Construct a solver that matches developer loads and dependencies under GA population.',
      pts: 8,
      comp: Complexity.XL,
      prio: Priority.HIGH,
      status: TaskStatus.TODO,
      sprintId: activeSprint.id,
      assigneeId: developer2.id
    },
    {
      title: 'Design premium glassmorphism dashboard layout',
      desc: 'Craft a beautiful UI utilizing tailwind blur filters and harmonious color palettes.',
      pts: 3,
      comp: Complexity.M,
      prio: Priority.MEDIUM,
      status: TaskStatus.IN_REVIEW,
      sprintId: activeSprint.id,
      assigneeId: scrumMaster.id
    },

    // Backlog tasks (no sprint assigned)
    {
      title: 'Configure multi-stage Docker deployment configurations',
      desc: 'Formulate light alpine containers for high performance nginx and node APIs.',
      pts: 3,
      comp: Complexity.S,
      prio: Priority.MEDIUM,
      status: TaskStatus.TODO
    },
    {
      title: 'Write comprehensive OpenAPI documentation spec',
      desc: 'Expose endpoints schemas, request bodies, and expected outputs cleanly.',
      pts: 2,
      comp: Complexity.XS,
      prio: Priority.LOW,
      status: TaskStatus.TODO
    },
    {
      title: 'Refactor chart components with elegant Recharts wrappers',
      desc: 'Support dynamic theme swapping inside the analytics visualizations.',
      pts: 5,
      comp: Complexity.M,
      prio: Priority.MEDIUM,
      status: TaskStatus.TODO
    }
  ];

  for (const t of taskData) {
    const createdTask = await prisma.task.create({
      data: {
        projectId: project.id,
        sprintId: t.sprintId || null,
        title: t.title,
        description: t.desc,
        storyPoints: t.pts,
        complexity: t.comp as any,
        priority: t.prio as any,
        status: t.status as any,
        assigneeId: t.assigneeId || null,
        actualHours: t.actual || null
      }
    });

    // Save estimation
    const baseHrs = t.pts * 4;
    await prisma.estimation.create({
      data: {
        taskId: createdTask.id,
        estimatedHours: baseHrs,
        riskLevel: t.comp === Complexity.XL ? 'CRITICAL' : (t.comp === Complexity.L ? 'HIGH' : 'MEDIUM'),
        confidenceScore: 0.85,
        method: t.status === TaskStatus.DONE ? 'neural_network' : 'rule_based'
      }
    });

    // Save Priority Score
    const WSJF = (8 * 0.35 + 8 * 0.30 + 5 * 0.20) / (baseHrs * 0.15 || 1);
    await prisma.priorityScore.create({
      data: {
        taskId: createdTask.id,
        businessValue: 8,
        urgency: 8,
        timeCriticality: 5,
        effort: baseHrs,
        totalScore: Math.round(WSJF * 100) / 100,
        rationale: 'Balanced delivery weight priority score.'
      }
    });
  }

  console.log('Backlog and sprint tasks fully seeded.');
  console.log('Database successfully seeded! 🌱');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
