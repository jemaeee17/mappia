const { sequelize } = require('../config/db');

async function addRiderIdToOrders() {
  try {
    console.log('Adding rider_id column to orders table...');
    
    // Check if column already exists
    const [results] = await sequelize.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='orders' AND column_name='rider_id';
    `);

    if (results.length > 0) {
      console.log('rider_id column already exists. Skipping...');
      return;
    }

    // Add rider_id column
    await sequelize.query(`
      ALTER TABLE orders 
      ADD COLUMN rider_id UUID REFERENCES users(id) ON DELETE SET NULL;
    `);

    console.log('✅ Successfully added rider_id column to orders table');
  } catch (error) {
    console.error('Error adding rider_id column:', error);
    throw error;
  }
}

// Run migration if called directly
if (require.main === module) {
  addRiderIdToOrders()
    .then(() => {
      console.log('Migration completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

module.exports = addRiderIdToOrders;
