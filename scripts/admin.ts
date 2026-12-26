import 'dotenv/config';
import { setAdmin } from '../src/services/admin';
import { prisma } from '../src/lib/prisma';

const [email, flag] = process.argv.slice(2);
if (!email || (flag && flag !== '--revoke')) {
  console.error('Usage: npm run admin -- you@example.com [--revoke]');
  process.exit(1);
}
setAdmin(email, !flag)
  .then(() => console.log(flag ? 'Admin access removed.' : 'Admin access granted.'))
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
