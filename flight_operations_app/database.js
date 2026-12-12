require('dotenv').config();
const mongoose = require('mongoose');

		//Schema 1
	const aircraftSchema = new mongoose.Schema(
		{
			registration_tail_number: {
				type: String,
				required: [true, 'Registration tail number is required'],
				unique: true,
				uppercase: true,
				trim: true
			},
			aircraft_model: {
				type: String,
				required: [true, 'Aircraft model is required'],
				trim: true
			},
			aircraft_category: {
				type: String,
				enum: {
					values: ['Single-Piston', 'Twin-Piston', 'Turboprop', 'Jet'],
					message: '{VALUE} is not a valid aircraft category'
				}
			},
			flight_hours_logged: {
				type: Number,
				required: [true, 'Flight hours logged required'],
				min: [0, 'Flight hours cannot be negative']
			},
			fuel_burn_rate_gph: {
				type: Number,
				required: [true, 'Fuel burn rate is required'],
				min: [0, 'Fuel burn rate cannot be negative']
			},
			maintenance_status: {
				type: String,
			required: [true, 'Maintenance status is required'],
			enum: {
				values: ['Airworthy', 'Inspection Due', 'AOG'],
				message: '{VALUE} is not a valid maintenance status'
				}
			},
			last_inspection_date: {
				type: Date,
				required: [true, 'Last inspection is required']
			}
		},
		{ timestamps: true }
	);

		//Schema 2
	const flightSchema = new mongoose.Schema(
		{
			tail_number: {
				type: String,
				required: [true, 'Tail number is required'],
				uppercase: true,
				trim: true
			},
			departure_icao: {
				type: String,
				required: [true, 'Departure ICAO is required'],
				uppercase: true,
				trim: true,
				match: [/^[A-Z]{4}$/, 'Departure ICAO must be a 4-letter code']
			},
			departure_iata: {
				type: String,
				required: false, 
				uppercase: true,
				trim: true,
				set: (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
				match: [/^[A-Z]{3}$/, 'Departure IATA must be a 3-letter code']
			},
			arrival_icao: {
				type: String,
				required: [true, 'Arrival ICAO is required'],
				uppercase: true,
				trim: true,
				match: [/^[A-Z]{4}$/, 'Arrival ICAO must be a 4-letter code']
			},
			arrival_iata: {
				type: String,
				required: false,
				uppercase: true,
				trim: true,
				set: (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
				match: [/^[A-Z]{3}$/, 'Arrival IATA must be a 3-letter code']
			},
			duration_hours: {
				type: Number,
				required: [true, 'Duration in hours is required'],
				min: [0.1, 'Duration must be greater than 0']
			},
			fuel_burned: {
				type: Number,
				required: [true, 'Fuel burned is required'],
				min: [0.1, 'Fuel burned must be greater than 0']
			},
			flight_date: {
				type: Date,
				required: [true, 'Flight date is required'],
				default: Date.now
			}
		},
		{ timestamps: true }
	);
	//Schema 3
	
	const contactInquirySchema = new mongoose.Schema(
			{
				name: {
					type: String,
					required: [true, 'Name is required'],
					trim: true,
					maxlength: [120, 'Name cannot exceed 120 characters']
				},
				email: {
					type: String,
					required: [true, 'Email address is required'],
					trim: true,
					lowercase: true,
					maxlength: [160, 'Email cannot exceed 160 characters']
				},
				subject: {
					type: String,
					required: [true, 'Subject is required'],
					trim: true,
					maxlength: [160, 'Subject cannot exceed 160 characters']
				},
				message: {
					type: String,
					required: [true, 'Message is required'],
					trim: true,
					maxlength: [2000, 'Message cannot exceed 2000 characters']
				}
			},
		{ timestamps: true }
	);

	const Aircraft = mongoose.model('Aircraft', aircraftSchema);
	const Flight = mongoose.model('Flight', flightSchema);
	const ContactInquiry = mongoose.model('ContactInquiry', contactInquirySchema);

	const initialAircraft = [
		//Section 1: Single Engined Piston Aircraft
		
		{ registration_tail_number: 'EI-GHI', aircraft_model: 'Piper PA-22-150 Colt', aircraft_category: 'Single-Piston', flight_hours_logged: 2750.5, fuel_burn_rate_gph: 6.0, maintenance_status: 'AOG', last_inspection_date: '2025-10-25' },
		{ registration_tail_number: 'EI-GTC', aircraft_model: 'Robin HR200/120', aircraft_category: 'Single-Piston', flight_hours_logged: 4004.6, fuel_burn_rate_gph: 5.8, maintenance_status: 'Airworthy', last_inspection_date: '2026-06-20' },
		{ registration_tail_number: 'EI-AWN', aircraft_model: 'Cessna 172F Skyhawk', aircraft_category: 'Single-Piston', flight_hours_logged: 4150.0, fuel_burn_rate_gph: 9.5, maintenance_status: 'Airworthy', last_inspection_date: '2026-07-12' },
		{ registration_tail_number: 'EI-PIP', aircraft_model: 'Piper PA-28 Archer II', aircraft_category: 'Single-Piston', flight_hours_logged: 2345.5, fuel_burn_rate_gph: 10.0, maintenance_status: 'Airworthy', last_inspection_date: '2026-10-01' },
		
		//Section 2: Twin Engined Piston Aircraft
		
		{ registration_tail_number: 'N729LH', aircraft_model: 'Beechcraft Baron G58', aircraft_category: 'Twin-Piston', flight_hours_logged: 1620.0, fuel_burn_rate_gph: 26.8, maintenance_status: 'Airworthy', last_inspection_date: '2026-08-10' },
		{ registration_tail_number: 'EI-CES', aircraft_model: 'Cessna 402C Businessliner', aircraft_category: 'Twin-Piston', flight_hours_logged: 3410.5, fuel_burn_rate_gph: 36.0, maintenance_status: 'Inspection Due', last_inspection_date: '2026-04-28' },
		{ registration_tail_number: 'EI-DIA', aircraft_model: 'Diamond DA62', aircraft_category: 'Twin-Piston', flight_hours_logged: 620.0, fuel_burn_rate_gph: 15.8, maintenance_status: 'Airworthy', last_inspection_date: '2026-10-14' },
		{ registration_tail_number: 'N20WF', aircraft_model: 'Cessna 310R', aircraft_category: 'Twin-Piston', flight_hours_logged: 4241.0, fuel_burn_rate_gph: 32.0, maintenance_status: 'AOG', last_inspection_date: '2024-10-10' },
		
		//Section 3: Turboprop Aircraft
		{ registration_tail_number: 'EI-NCI', aircraft_model: 'Epic E1000 AX', aircraft_category: 'Turboprop', flight_hours_logged: 1420.5, fuel_burn_rate_gph: 68.4, maintenance_status: 'Airworthy', last_inspection_date: '2026-08-15' },
		{ registration_tail_number: 'EI-DEV', aircraft_model: 'Mitsubishi MU-2-60 Marquise', aircraft_category: 'Turboprop', flight_hours_logged: 2890.0, fuel_burn_rate_gph: 110.2, maintenance_status: 'Inspection Due', last_inspection_date: '2026-05-10' },
		{ registration_tail_number: 'EI-FLT', aircraft_model: 'Pilatus PC-12 NG', aircraft_category: 'Turboprop', flight_hours_logged: 950.2, fuel_burn_rate_gph: 55.0, maintenance_status: 'Airworthy', last_inspection_date: '2026-09-20' },
		{ registration_tail_number: 'EI-AIR', aircraft_model: 'Daher TBM 980', aircraft_category: 'Turboprop', flight_hours_logged: 50.8, fuel_burn_rate_gph: 62.1, maintenance_status: 'AOG', last_inspection_date: '2026-03-01' },
		
		//Section 4: Jet Aircraft
		{ registration_tail_number: 'N216CE', aircraft_model: 'Cirrus SF50 Vision Jet G2+', aircraft_category: 'Jet', flight_hours_logged: 480.0, fuel_burn_rate_gph: 48.0, maintenance_status: 'Airworthy', last_inspection_date: '2026-09-05' },
		{ registration_tail_number: 'N89CJ', aircraft_model: 'Cessna Citation CJ4', aircraft_category: 'Jet', flight_hours_logged: 1840.4, fuel_burn_rate_gph: 165.0, maintenance_status: 'Airworthy', last_inspection_date: '2026-07-28' },
		{ registration_tail_number: 'OY-SES', aircraft_model: 'Embraer Phenom 300E', aircraft_category: 'Jet', flight_hours_logged: 1190.2, fuel_burn_rate_gph: 175.5, maintenance_status: 'Inspection Due', last_inspection_date: '2026-04-14' },
		{ registration_tail_number: 'N45GH', aircraft_model: 'Bombardier Learjet 45XR', aircraft_category: 'Jet', flight_hours_logged: 2150.0, fuel_burn_rate_gph: 195.0, maintenance_status: 'Airworthy', last_inspection_date: '2026-08-22' }
		
	];

async function seedDatabase() {
	const existingCount = await Aircraft.countDocuments();
	if (existingCount > 0) {
		console.log(`Aircraft collection already seeded (${existingCount} records); skipping overwrite`);
		return;
	}
	
	await Aircraft.insertMany(initialAircraft);
	console.log('Aircraft collection seeded with initial fleet');
}

async function connectDB() {
	if(!process.env.MONGODB_URI) {
		throw new Error('Missing MONGODB_URI in enviroment variables (.env)');
	}
	
	await mongoose.connect(process.env.MONGODB_URI);
	console.log('Connected to MongoDB');
	await seedDatabase();
	
	}

module.exports = { 
	connectDB, 
	Aircraft, 
	Flight, 
	ContactInquiry,
	seedDatabase 

};
