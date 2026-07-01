import { SprintService } from '../services/sprint.service.js';
import prisma from '../utils/prisma.js';

async function main() {
  try {
    const service = new SprintService();
    const payload = {
      projectId: "bc6e4843-989d-46ba-a0f6-e63a625d78f4",
      name: "Core Auth & Security Setup",
      capacityHours: 120,
      goal: "Build secure authentication, authorization, user roles, and foundational security required for AML workflows.",
      // If the frontend also sends null dates:
      startDate: undefined,
      endDate: undefined
    };

    console.log('Calling SprintService.createSprint with payload:', JSON.stringify(payload, null, 2));
    const result = await service.createSprint(payload);
    console.log('Success:', result);
  } catch (error: any) {
    console.error('ERROR OCCURRED IN SERVICE:');
    console.error(error.message || error);
    if (error.stack) {
      console.error(error.stack);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main();
