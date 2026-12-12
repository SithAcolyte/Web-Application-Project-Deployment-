const path = require('path');
const express = require('express');
const cors = require('cors');
const { body, validationResult } = require('express-validator');
const { connectDB, Aircraft, Flight, ContactInquiry, seedDatabase } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const flightValidation = [
  body('tail_number').trim().notEmpty().withMessage('Tail number is required'),
  body('departure_icao')
    .trim()
    .isLength({ min: 4, max: 4 })
    .isAlpha()
    .withMessage('Departure ICAO must be a 4-letter code'),
  body('departure_iata')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ min: 3, max: 3 })
    .isAlpha()
    .withMessage('Departure IATA must be a 3-letter code'),
  body('arrival_icao')
    .trim()
    .isLength({ min: 4, max: 4 })
    .isAlpha()
    .withMessage('Arrival ICAO must be a 4-letter code'),
  body('arrival_iata')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ min: 3, max: 3 })
    .isAlpha()
    .withMessage('Arrival IATA must be a 3-letter code'),
  body('duration_hours').isFloat({ gt: 0 }).withMessage('Duration must be greater than 0'),
  body('fuel_burned').isFloat({ gt: 0 }).withMessage('Fuel burned must be greater than 0'),
  body('flight_date').optional({ checkFalsy: true }).isISO8601().withMessage('Valid flight date required')
];

const statusUpdateValidation = [
  body('maintenance_status')
    .trim()
    .isIn(['Airworthy', 'Inspection Due', 'AOG'])
    .withMessage('Status must be Airworthy, Inspection Due, or AOG'),
  body('last_inspection_date')
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage('Last inspection date must be a valid date')
];

const contactValidation = [
  body('name').trim().notEmpty().withMessage('Your name is required'),
  body('email').trim().isEmail().withMessage('A valid email address is required'),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('message').trim().notEmpty().withMessage('Message is required')
];

function buildStatusUpdatePayload({ maintenance_status, last_inspection_date }) {
  const updateFields = { maintenance_status };

  if (last_inspection_date) {
    updateFields.last_inspection_date = new Date(last_inspection_date);
  }

  return updateFields;
}

async function getFleetSummary(filter = {}) {
  const fleet = await Aircraft.find(filter).sort({ registration_tail_number: 1 }).lean();
  const totalHours = fleet.reduce((sum, ac) => sum + Number(ac.flight_hours_logged || 0), 0);
  const airworthyCount = fleet.filter(ac => ac.maintenance_status === 'Airworthy').length;
  const avgBurnRate = fleet.length
    ? fleet.reduce((sum, ac) => sum + Number(ac.fuel_burn_rate_gph || 0), 0) / fleet.length
    : 0;

  return {
    fleet,
    count: fleet.length,
    summary: {
      total_fleet_hours: totalHours.toFixed(1),
      airworthy_percentage: fleet.length
        ? ((airworthyCount / fleet.length) * 100).toFixed(1) + '%'
        : '0.0%',
      avg_fuel_burn_gph: avgBurnRate.toFixed(1)
    }
  };
}

app.get('/', async (req, res) => {
  try {
    const { fleet, count, summary } = await getFleetSummary();
    res.render('index', {
      title: 'Fleet Dashboard',
      fleet,
      count,
      summary
    });
  } catch (err) {
    res.status(500).send('Error rendering dashboard: ' + err.message);
  }
});

app.get('/contact', (req, res) => {
  res.render('contact', {
    title: 'Contact'
  });
});

app.get('/api/v1/fleet', async (req, res) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') {
      filter.aircraft_category = req.query.category;
    }

    const { fleet, count, summary } = await getFleetSummary(filter);

    res.json({
      success: true,
      count,
      summary,
      data: fleet
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.patch('/api/v1/fleet/:tail_number/status', statusUpdateValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const tailNumber = req.params.tail_number.trim().toUpperCase();

  try {
    const updatedAircraft = await Aircraft.findOneAndUpdate(
      { registration_tail_number: tailNumber },
      { $set: buildStatusUpdatePayload(req.body) },
      { new: true, runValidators: true }
    );

    if (!updatedAircraft) {
      return res.status(404).json({
        success: false,
        error: `Aircraft ${tailNumber} not found`
      });
    }

    return res.status(200).json({
      success: true,
      message: `Updated ${tailNumber} status to ${updatedAircraft.maintenance_status}`,
      data: updatedAircraft
    });
  } catch (err) {
    console.error(`Error updating status for ${tailNumber}:`, err);
    return res.status(500).json({
      success: false,
      error: 'Failed to update aircraft maintenance status'
    });
  }
});

app.get('/api/v1/flights', async (req, res) => {
  try {
    const flights = await Flight.find().sort({ flight_date: -1, createdAt: -1 }).lean();
    res.json({
      success: true,
      count: flights.length,
      data: flights
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/v1/flights', flightValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const {
    tail_number,
    departure_icao,
    departure_iata,
    arrival_icao,
    arrival_iata,
    duration_hours,
    fuel_burned,
    flight_date
  } = req.body;

  const normalizedTail = tail_number.trim().toUpperCase();
  const hoursToAdd = Number(duration_hours);

  try {
    const aircraft = await Aircraft.findOne({ registration_tail_number: normalizedTail });
    if (!aircraft) {
      return res.status(404).json({
        success: false,
        error: `Aircraft ${normalizedTail} not found in fleet`
      });
    }

    const createdFlight = await Flight.create({
      tail_number: normalizedTail,
      departure_icao: departure_icao.trim().toUpperCase(),
      departure_iata: departure_iata ? departure_iata.trim().toUpperCase() : '',
      arrival_icao: arrival_icao.trim().toUpperCase(),
      arrival_iata: arrival_iata ? arrival_iata.trim().toUpperCase() : '',
      duration_hours: hoursToAdd,
      fuel_burned: Number(fuel_burned),
      flight_date: flight_date ? new Date(flight_date) : new Date()
    });

    await Aircraft.updateOne(
      { registration_tail_number: normalizedTail },
      { $inc: { flight_hours_logged: hoursToAdd } }
    );

    return res.status(201).json({
      success: true,
      message: `Flight logged for ${normalizedTail} (+${hoursToAdd} hrs)`,
      data: createdFlight
    });
  } catch (err) {
    console.error('Error creating flight:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/v1/flights/:id', async (req, res) => {
  try {
    const deleted = await Flight.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Flight record not found' });
    }

    const hoursToSubtract = Number(deleted.duration_hours || 0);
    await Aircraft.updateOne(
      { registration_tail_number: deleted.tail_number },
      { $inc: { flight_hours_logged: -hoursToSubtract } }
    );

    return res.json({
      success: true,
      message: `Flight record deleted (${hoursToSubtract} hrs removed from ${deleted.tail_number})`
    });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

app.post('/api/v1/contact', contactValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const inquiry = await ContactInquiry.create({
      name: req.body.name,
      email: req.body.email,
      subject: req.body.subject,
      message: req.body.message
    });

    return res.status(201).json({
      success: true,
      message: 'Inquiry recorded for Flight Dispatch.',
      data: { id: inquiry._id, createdAt: inquiry.createdAt }
    });
  } catch (err) {
    console.error('Error saving contact inquiry:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to save contact inquiry'
    });
  }
});

app.use((err, req, res, next) => {
  if (err && err.code === 11000) {
    return res.status(409).json({
      success: false,
      error: 'Duplicate record already exists'
    });
  }

  if (err && err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: err.message
    });
  }

  console.error('Unhandled server error:', err);
  return res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Flight Operations server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();