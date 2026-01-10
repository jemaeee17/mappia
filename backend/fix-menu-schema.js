const { sequelize } = require('./config/db');

async function fixMenuSchema() {
  try {
    console.log('Connecting to database...');
    await sequelize.authenticate();
    console.log('Database connected.');

    // Check current table structure
    const [results] = await sequelize.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'menu_items' AND column_name = 'id';
    `);

    if (results.length === 0) {
      console.log('Table menu_items does not exist. It will be created on next sync.');
      process.exit(0);
    }

    const currentType = results[0].data_type;
    console.log(`Current id column type: ${currentType}`);

    if (currentType === 'uuid') {
      console.log('✓ Schema is already correct. No changes needed.');
      process.exit(0);
    }

    console.log('Fixing schema...');
    
    // Drop the table and recreate it with correct schema
    // WARNING: This will delete all existing menu items
    await sequelize.query('DROP TABLE IF EXISTS menu_items CASCADE;');
    console.log('✓ Dropped old menu_items table');

    // Sync will recreate the table with correct schema
    const MenuItem = require('./models/MenuItem');
    await MenuItem.sync({ force: false });
    console.log('✓ Created menu_items table with correct UUID schema');

    console.log('\n✅ Schema fixed successfully!');
    console.log('⚠️  Note: All existing menu items were deleted.');
    console.log('You can now restart your server and add menu items.');

  } catch (error) {
    console.error('❌ Error fixing schema:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

fixMenuSchema();

