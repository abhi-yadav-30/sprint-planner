import prisma from '../utils/prisma.js';

async function main() {
  try {
    const projectId = "bc6e4843-989d-46ba-a0f6-e63a625d78f4";
    const sprintCount = await prisma.sprint.count({ where: { projectId } });
    console.log('Sprint count:', sprintCount);

    const data = {
      name: "Core Auth & Security Setup",
      goal: "Build secure authentication, authorization, user roles, and foundational security required for AML workflows.",
      capacityHours: 120,
      project: { connect: { id: projectId } },
    };

    console.log('Attempting to create sprint with data:', JSON.stringify(data, null, 2));

    const result = await prisma.sprint.create({ data });
    console.log('Success:', result);
  } catch (error: any) {
    console.error('ERROR OCCURRED:');
    console.error(error.message || error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
