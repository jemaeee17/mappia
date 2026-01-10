require('dotenv').config();
const { sequelize } = require('./config/db');
const User = require('./models/User');

async function checkRiders() {
  try {
    await sequelize.authenticate();
    console.log('Database connected');

    // Get all riders
    const riders = await User.findAll({
      where: { role: 'rider' },
      attributes: ['id', 'name', 'email', 'latitude', 'longitude', 'city', 'approvalStatus']
    });

    console.log(`\nTotal riders found: ${riders.length}\n`);

    if (riders.length === 0) {
      console.log('No riders found in database');
      return;
    }

    riders.forEach((rider, idx) => {
      console.log(`Rider ${idx + 1}:`);
      console.log(`  ID: ${rider.id}`);
      console.log(`  Name: ${rider.name}`);
      console.log(`  Email: ${rider.email}`);
      console.log(`  Approval Status: ${rider.approvalStatus}`);
      console.log(`  Latitude: ${rider.latitude}`);
      console.log(`  Longitude: ${rider.longitude}`);
      console.log(`  City: ${rider.city || 'Not set'}`);
      console.log(`  Has Location: ${!!(rider.latitude && rider.longitude)}`);
      console.log(`  Is Approved: ${rider.approvalStatus === 'approved'}`);
      console.log(`  Would Appear in List: ${rider.approvalStatus === 'approved' && !!(rider.latitude && rider.longitude)}\n`);
    });

    const approvedWithLocation = riders.filter(r => 
      r.approvalStatus === 'approved' && 
      r.latitude != null && 
      r.longitude != null
    );

    console.log(`\nSummary:`);
    console.log(`  Total riders: ${riders.length}`);
    console.log(`  Approved: ${riders.filter(r => r.approvalStatus === 'approved').length}`);
    console.log(`  With location: ${riders.filter(r => r.latitude && r.longitude).length}`);
    console.log(`  Approved with location: ${approvedWithLocation.length}`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

checkRiders();
