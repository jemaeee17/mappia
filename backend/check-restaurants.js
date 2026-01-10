const { sequelize } = require('./config/db');
const User = require('./models/User');
const MenuItem = require('./models/MenuItem');

async function checkRestaurants() {
  try {
    await sequelize.authenticate();
    console.log('Database connected.\n');

    // Check all restaurants
    const allRestaurants = await User.findAll({
      where: { role: 'restaurant' },
      attributes: ['id', 'name', 'email', 'approvalStatus']
    });

    console.log(`Total restaurants in database: ${allRestaurants.length}\n`);

    if (allRestaurants.length === 0) {
      console.log('❌ No restaurants found in the database.');
      console.log('   You need to create restaurant accounts first.');
      process.exit(0);
    }

    // Show all restaurants with their approval status
    console.log('Restaurants and their approval status:');
    console.log('=' .repeat(60));
    allRestaurants.forEach((rest, index) => {
      const status = rest.approvalStatus === 'approved' ? '✅ APPROVED' : '⏳ PENDING';
      console.log(`${index + 1}. ${rest.name} - ${status}`);
    });

    // Check approved restaurants
    const approvedRestaurants = await User.findAll({
      where: {
        role: 'restaurant',
        approvalStatus: 'approved'
      },
      attributes: ['id', 'name']
    });

    console.log('\n' + '='.repeat(60));
    console.log(`✅ Approved restaurants: ${approvedRestaurants.length}`);

    if (approvedRestaurants.length === 0) {
      console.log('\n⚠️  No approved restaurants found!');
      console.log('   You need to approve restaurants through the admin panel.');
      console.log('   Or you can manually approve them in the database.');
    } else {
      console.log('\nApproved restaurant names:');
      approvedRestaurants.forEach((rest, index) => {
        console.log(`   ${index + 1}. ${rest.name} (ID: ${rest.id})`);
      });
    }

    // Check menu items for approved restaurants
    if (approvedRestaurants.length > 0) {
      console.log('\n' + '='.repeat(60));
      console.log('Menu items for approved restaurants:');
      for (const rest of approvedRestaurants) {
        const menuItems = await MenuItem.findAll({
          where: { restaurantId: rest.id },
          attributes: ['id', 'name', 'price', 'available']
        });
        console.log(`\n${rest.name}: ${menuItems.length} menu items`);
        if (menuItems.length > 0) {
          menuItems.slice(0, 3).forEach(item => {
            console.log(`   - ${item.name}: $${item.price} (${item.available ? 'available' : 'unavailable'})`);
          });
          if (menuItems.length > 3) {
            console.log(`   ... and ${menuItems.length - 3} more`);
          }
        }
      }
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

checkRestaurants();

