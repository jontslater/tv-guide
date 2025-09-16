const { execSync } = require('child_process');

console.log('🚀 Setting up Streaming Schedule App...\n');

try {
  console.log('📦 Installing dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  
  console.log('\n🗄️  Setting up database...');
  execSync('npx prisma generate', { stdio: 'inherit' });
  execSync('npx prisma db push', { stdio: 'inherit' });
  
  console.log('\n✅ Setup complete!');
  console.log('\n📋 Next steps:');
  console.log('1. Copy env.example to .env.local');
  console.log('2. Add your OAuth credentials to .env.local');
  console.log('3. Run: npm run dev');
  console.log('4. Open: http://localhost:3000');
  
} catch (error) {
  console.error('❌ Setup failed:', error.message);
  process.exit(1);
}
