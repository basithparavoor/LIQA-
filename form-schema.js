(function (global) {
  const LEGACY_FIELDS = new Set([
    'full_name', 'email', 'phone', 'whatsapp',
    'place', 'post_office', 'district', 'state', 'pin',
    'department', 'institution', 'moral_unit', 'moral_division', 'designation', 'tgi_id',
    'attending_liqa', 'food_preference', 'with_family',
    'family_total', 'male_members', 'female_members', 'adult_members', 'child_members',
    'at_main_campus', 'arrival_date', 'arrival_time', 'departure_date', 'departure_time'
  ]);

  const NUMBER_LEGACY_FIELDS = new Set([
    'family_total', 'male_members', 'female_members', 'adult_members', 'child_members'
  ]);

  const INDIA_DISTRICTS_BY_STATE = {
    'KERALA': [
      'Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kasaragod', 'Kollam',
      'Kottayam', 'Kozhikode', 'Malappuram', 'Palakkad', 'Pathanamthitta',
      'Thiruvananthapuram', 'Thrissur', 'Wayanad'
    ],
    'TAMIL NADU': [
      'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri',
      'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram', 'Kanyakumari', 'Karur',
      'Krishnagiri', 'Madurai', 'Mayiladuthurai', 'Nagapattinam', 'Namakkal',
      'Nilgiris', 'Perambalur', 'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem',
      'Sivaganga', 'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli',
      'Tirunelveli', 'Tirupathur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai',
      'Tiruvarur', 'Vellore', 'Viluppuram', 'Virudhunagar'
    ],
    'KARNATAKA': [
      'Bagalkot', 'Ballari', 'Belagavi', 'Bengaluru Rural', 'Bengaluru Urban',
      'Bidar', 'Chamarajanagar', 'Chikkaballapur', 'Chikkamagaluru', 'Chitradurga',
      'Dakshina Kannada', 'Davanagere', 'Dharwad', 'Gadag', 'Hassan', 'Haveri',
      'Kalaburagi', 'Kodagu', 'Kolar', 'Koppal', 'Mandya', 'Mysuru', 'Raichur',
      'Ramanagara', 'Shivamogga', 'Tumakuru', 'Udupi', 'Uttara Kannada',
      'Vijayanagara', 'Vijayapura', 'Yadgir'
    ],
    'ANDHRA PRADESH': [
      'Alluri Sitharama Raju', 'Anakapalli', 'Anantapur', 'Annamayya', 'Bapatla',
      'Chittoor', 'Dr. B.R. Ambedkar Konaseema', 'East Godavari', 'Eluru', 'Guntur',
      'Kakinada', 'Krishna', 'Kurnool', 'Nandyal', 'NTR', 'Palnadu',
      'Parvathipuram Manyam', 'Prakasam', 'Sri Potti Sriramulu Nellore',
      'Sri Sathya Sai', 'Srikakulam', 'Tirupati', 'Visakhapatnam', 'Vizianagaram',
      'West Godavari', 'YSR Kadapa'
    ],
    'TELANGANA': [
      'Adilabad', 'Bhadradri Kothagudem', 'Hanumakonda', 'Hyderabad', 'Jagtial',
      'Jangaon', 'Jayashankar Bhupalpally', 'Jogulamba Gadwal', 'Kamareddy',
      'Karimnagar', 'Khammam', 'Kumuram Bheem Asifabad', 'Mahabubabad',
      'Mahabubnagar', 'Mancherial', 'Medak', 'Medchal-Malkajgiri', 'Mulugu',
      'Nagarkurnool', 'Nalgonda', 'Narayanpet', 'Nirmal', 'Nizamabad',
      'Peddapalli', 'Rajanna Sircilla', 'Ranga Reddy', 'Sangareddy', 'Siddipet',
      'Suryapet', 'Vikarabad', 'Wanaparthy', 'Warangal', 'Yadadri Bhuvanagiri'
    ],
    'GOA': ['North Goa', 'South Goa'],
    'MAHARASHTRA': [
      'Ahilyanagar', 'Akola', 'Amravati', 'Beed', 'Bhandara', 'Buldhana',
      'Chandrapur', 'Chhatrapati Sambhajinagar', 'Dharashiv', 'Dhule', 'Gadchiroli',
      'Gondia', 'Hingoli', 'Jalgaon', 'Jalna', 'Kolhapur', 'Latur', 'Mumbai City',
      'Mumbai Suburban', 'Nagpur', 'Nanded', 'Nandurbar', 'Nashik', 'Palghar',
      'Parbhani', 'Pune', 'Raigad', 'Ratnagiri', 'Sangli', 'Satara', 'Sindhudurg',
      'Solapur', 'Thane', 'Wardha', 'Washim', 'Yavatmal'
    ],
    'GUJARAT': [
      'Ahmedabad', 'Amreli', 'Anand', 'Aravalli', 'Banaskantha', 'Bharuch',
      'Bhavnagar', 'Botad', 'Chhota Udaipur', 'Dahod', 'Dang', 'Devbhumi Dwarka',
      'Gandhinagar', 'Gir Somnath', 'Jamnagar', 'Junagadh', 'Kheda', 'Kutch',
      'Mahisagar', 'Mehsana', 'Morbi', 'Narmada', 'Navsari', 'Panchmahal',
      'Patan', 'Porbandar', 'Rajkot', 'Sabarkantha', 'Surat', 'Surendranagar',
      'Tapi', 'Vadodara', 'Valsad'
    ],
    'RAJASTHAN': [
      'Ajmer', 'Alwar', 'Banswara', 'Baran', 'Barmer', 'Bharatpur', 'Bhilwara',
      'Bikaner', 'Bundi', 'Chittorgarh', 'Churu', 'Dausa', 'Dholpur', 'Dungarpur',
      'Hanumangarh', 'Jaipur', 'Jaisalmer', 'Jalore', 'Jhalawar', 'Jhunjhunu',
      'Jodhpur', 'Karauli', 'Kota', 'Nagaur', 'Pali', 'Pratapgarh', 'Rajsamand',
      'Sawai Madhopur', 'Sikar', 'Sirohi', 'Sri Ganganagar', 'Tonk', 'Udaipur'
    ],
    'MADHYA PRADESH': [
      'Agar Malwa', 'Alirajpur', 'Anuppur', 'Ashoknagar', 'Balaghat', 'Barwani',
      'Betul', 'Bhind', 'Bhopal', 'Burhanpur', 'Chhatarpur', 'Chhindwara', 'Damoh',
      'Datia', 'Dewas', 'Dhar', 'Dindori', 'Guna', 'Gwalior', 'Harda', 'Indore',
      'Jabalpur', 'Jhabua', 'Katni', 'Khandwa', 'Khargone', 'Maihar', 'Mandla',
      'Mandsaur', 'Mauganj', 'Morena', 'Narmadapuram', 'Narsinghpur', 'Neemuch',
      'Niwari', 'Pandhurna', 'Panna', 'Raisen', 'Rajgarh', 'Ratlam', 'Rewa',
      'Sagar', 'Satna', 'Sehore', 'Seoni', 'Shahdol', 'Shajapur', 'Sheopur',
      'Shivpuri', 'Sidhi', 'Singrauli', 'Tikamgarh', 'Ujjain', 'Umaria', 'Vidisha'
    ],
    'UTTAR PRADESH': [
      'Agra', 'Aligarh', 'Ambedkar Nagar', 'Amethi', 'Amroha', 'Auraiya',
      'Ayodhya', 'Azamgarh', 'Baghpat', 'Bahraich', 'Ballia', 'Balrampur',
      'Banda', 'Barabanki', 'Bareilly', 'Basti', 'Bhadohi', 'Bijnor', 'Budaun',
      'Bulandshahr', 'Chandauli', 'Chitrakoot', 'Deoria', 'Etah', 'Etawah',
      'Farrukhabad', 'Fatehpur', 'Firozabad', 'Gautam Buddha Nagar', 'Ghaziabad',
      'Ghazipur', 'Gonda', 'Gorakhpur', 'Hamirpur', 'Hapur', 'Hardoi', 'Hathras',
      'Jalaun', 'Jaunpur', 'Jhansi', 'Kannauj', 'Kanpur Dehat', 'Kanpur Nagar',
      'Kasganj', 'Kaushambi', 'Kheri', 'Kushinagar', 'Lalitpur', 'Lucknow',
      'Maharajganj', 'Mahoba', 'Mainpuri', 'Mathura', 'Mau', 'Meerut', 'Mirzapur',
      'Moradabad', 'Muzaffarnagar', 'Pilibhit', 'Pratapgarh', 'Prayagraj',
      'Raebareli', 'Rampur', 'Saharanpur', 'Sambhal', 'Sant Kabir Nagar',
      'Shahjahanpur', 'Shamli', 'Shravasti', 'Siddharthnagar', 'Sitapur',
      'Sonbhadra', 'Sultanpur', 'Unnao', 'Varanasi'
    ],
    'BIHAR': [
      'Araria', 'Arwal', 'Aurangabad', 'Banka', 'Begusarai', 'Bhagalpur',
      'Bhojpur', 'Buxar', 'Darbhanga', 'East Champaran', 'Gaya', 'Gopalganj',
      'Jamui', 'Jehanabad', 'Kaimur', 'Katihar', 'Khagaria', 'Kishanganj',
      'Lakhisarai', 'Madhepura', 'Madhubani', 'Munger', 'Muzaffarpur', 'Nalanda',
      'Nawada', 'Patna', 'Purnia', 'Rohtas', 'Saharsa', 'Samastipur', 'Saran',
      'Sheikhpura', 'Sheohar', 'Sitamarhi', 'Siwan', 'Supaul', 'Vaishali',
      'West Champaran'
    ],
    'JHARKHAND': [
      'Bokaro', 'Chatra', 'Deoghar', 'Dhanbad', 'Dumka', 'East Singhbhum',
      'Garhwa', 'Giridih', 'Godda', 'Gumla', 'Hazaribagh', 'Jamtara', 'Khunti',
      'Koderma', 'Latehar', 'Lohardaga', 'Pakur', 'Palamu', 'Ramgarh', 'Ranchi',
      'Sahibganj', 'Seraikela Kharsawan', 'Simdega', 'West Singhbhum'
    ],
    'WEST BENGAL': [
      'Alipurduar', 'Bankura', 'Birbhum', 'Cooch Behar', 'Dakshin Dinajpur',
      'Darjeeling', 'Hooghly', 'Howrah', 'Jalpaiguri', 'Jhargram', 'Kalimpong',
      'Kolkata', 'Malda', 'Murshidabad', 'Nadia', 'North 24 Parganas',
      'Paschim Bardhaman', 'Paschim Medinipur', 'Purba Bardhaman',
      'Purba Medinipur', 'Purulia', 'South 24 Parganas', 'Uttar Dinajpur'
    ],
    'ODISHA': [
      'Angul', 'Balangir', 'Balasore', 'Bargarh', 'Bhadrak', 'Boudh', 'Cuttack',
      'Deogarh', 'Dhenkanal', 'Gajapati', 'Ganjam', 'Jagatsinghpur', 'Jajpur',
      'Jharsuguda', 'Kalahandi', 'Kandhamal', 'Kendrapara', 'Kendujhar',
      'Khordha', 'Koraput', 'Malkangiri', 'Mayurbhanj', 'Nabarangpur', 'Nayagarh',
      'Nuapada', 'Puri', 'Rayagada', 'Sambalpur', 'Subarnapur', 'Sundargarh'
    ],
    'ASSAM': [
      'Bajali', 'Baksa', 'Barpeta', 'Biswanath', 'Bongaigaon', 'Cachar',
      'Charaideo', 'Chirang', 'Darrang', 'Dhemaji', 'Dhubri', 'Dibrugarh',
      'Dima Hasao', 'Goalpara', 'Golaghat', 'Hailakandi', 'Hojai', 'Jorhat',
      'Kamrup', 'Kamrup Metropolitan', 'Karbi Anglong', 'Karimganj', 'Kokrajhar',
      'Lakhimpur', 'Majuli', 'Morigaon', 'Nagaon', 'Nalbari', 'Sivasagar',
      'Sonitpur', 'South Salmara-Mankachar', 'Tamulpur', 'Tinsukia', 'Udalguri',
      'West Karbi Anglong'
    ],
    'DELHI': [
      'Central Delhi', 'East Delhi', 'New Delhi', 'North Delhi', 'North East Delhi',
      'North West Delhi', 'Shahdara', 'South Delhi', 'South East Delhi',
      'South West Delhi', 'West Delhi'
    ],
    'PUNJAB': [
      'Amritsar', 'Barnala', 'Bathinda', 'Faridkot', 'Fatehgarh Sahib', 'Fazilka',
      'Ferozepur', 'Gurdaspur', 'Hoshiarpur', 'Jalandhar', 'Kapurthala',
      'Ludhiana', 'Malerkotla', 'Mansa', 'Moga', 'Pathankot', 'Patiala',
      'Rupnagar', 'Sahibzada Ajit Singh Nagar', 'Sangrur',
      'Shaheed Bhagat Singh Nagar', 'Sri Muktsar Sahib', 'Tarn Taran'
    ],
    'HARYANA': [
      'Ambala', 'Bhiwani', 'Charkhi Dadri', 'Faridabad', 'Fatehabad', 'Gurugram',
      'Hisar', 'Jhajjar', 'Jind', 'Kaithal', 'Karnal', 'Kurukshetra',
      'Mahendragarh', 'Nuh', 'Palwal', 'Panchkula', 'Panipat', 'Rewari',
      'Rohtak', 'Sirsa', 'Sonipat', 'Yamunanagar'
    ],
    'HIMACHAL PRADESH': [
      'Bilaspur', 'Chamba', 'Hamirpur', 'Kangra', 'Kinnaur', 'Kullu',
      'Lahaul and Spiti', 'Mandi', 'Shimla', 'Sirmaur', 'Solan', 'Una'
    ],
    'UTTARAKHAND': [
      'Almora', 'Bageshwar', 'Chamoli', 'Champawat', 'Dehradun', 'Haridwar',
      'Nainital', 'Pauri Garhwal', 'Pithoragarh', 'Rudraprayag', 'Tehri Garhwal',
      'Udham Singh Nagar', 'Uttarkashi'
    ],
    'CHHATTISGARH': [
      'Balod', 'Baloda Bazar', 'Balrampur', 'Bastar', 'Bemetara', 'Bijapur',
      'Bilaspur', 'Dantewada', 'Dhamtari', 'Durg', 'Gariaband',
      'Gaurela-Pendra-Marwahi', 'Janjgir-Champa', 'Jashpur', 'Kabirdham',
      'Kanker', 'Khairagarh-Chhuikhadan-Gandai', 'Kondagaon', 'Korba', 'Koriya',
      'Mahasamund', 'Manendragarh-Chirmiri-Bharatpur', 'Mohla-Manpur-Ambagarh Chowki',
      'Mungeli', 'Narayanpur', 'Raigarh', 'Raipur', 'Rajnandgaon',
      'Sakti', 'Sarangarh-Bilaigarh', 'Sukma', 'Surajpur', 'Surguja'
    ]
  };

  const INSTITUTIONS_BY_DEPARTMENT = {
    'COLLEGE OF INTEGRATED STUDIES': [
      'TGCIS CHOUMINI',
      'TGCIS MAJHIKANDA',
      'TGCIS BISFI'
    ],
    'MODEL ACADEMY': [
      'MODEL ACADEMY SAMSI',
      'MODEL ACADEMY KONAR',
      'MODEL ACADEMY CHAKOLIA'
    ],
    'GROUP OF SCHOOLS': [
      'TPS MAJHIKANDA',
      'TPS GODDA',
      'TPS ANTLA',
      'TPS BALESHWAR',
      'TPS KASBAGOLA',
      'TPS RAIGANJ',
      'TPS MALLIKPUR',
      'NKPS CUTTACK',
      'MODEL SCHOOL BAGHAIT'
    ],
    'DAWRA AL HADITH': [
      'DAWRA MAJHIKANDA'
    ],
    'QURANIC SCHOOLS': [
      'TSQ BAGHAIT',
      'TSQ MALLIKPUR'
    ]
  };

  const DESIGNATIONS_BY_DEPARTMENT = {
    'DIRECTORATE': [
      'FOUNDER CUM DIRECTOR',
      'JOINT DIRECTOR',
      'PRO',
      'HR ASSISTANT',
      'GRO',
      'PROJECT MANAGER',
      'ACADEMIC DIRECTOR',
      'FINANCE MANAGER',
      'ACCOUNTANT',
      'PROJECT COORDINATOR',
      'MEDIA MANAGER',
      'MEDIA COORDINATOR',
      'VEHICLE & MAINTENANCE MANAGER',
      'GENERAL MANAGER',
      'CANTEEN MANAGER',
      'OTHER'
    ],
    'COLLEGE OF INTEGRATED STUDIES': [
      'PRINCIPAL',
      'AO',
      'TEACHER',
      'MENTOR'
    ],
    'MODEL ACADEMY': [
      'PRINCIPAL',
      'VICE PRINCIPAL',
      'AO',
      'TEACHER'
    ],
    'DAWRA AL HADITH': [
      'PRINCIPAL'
    ],
    'QURANIC SCHOOLS': [
      'PRINCIPAL',
      'VICE PRINCIPAL',
      'AO',
      'TEACHER'
    ],
    'GROUP OF SCHOOLS': [
      'PRINCIPAL',
      'VICE PRINCIPAL',
      'TEACHER',
      'AO',
      'FINANCE MANAGER'
    ],
    'COHI': [
      'CEO'
    ]
  };

  const MORAL_DIVISIONS = [
    'ISLAMPUR',
    'JHARKHAND',
    'KALIACHAK',
    'KATIHAR',
    'MURSHIDABAD',
    'SAMSI',
    'RAIGANJ',
    'BAISI',
    'DALKOLA'
  ];

  const MORAL_TMA_DESIGNATIONS = ['HOD', 'ASSISTANT HOD', 'OFFICE SECRETARY'];
  const MORAL_DIVISION_DESIGNATIONS = ['HEAD'];

  const DEFAULT_FORM_CONFIG = {
    version: 3,
    branding: {
      brandmark: 'T',
      eyebrow: 'THAIBA GARDEN GROUP OF INSTITUTIONS',
      title: "Liqa' Programme & Visit Registration",
      subtitle: 'Please complete the details below accurately.',
      submitText: 'SUBMIT REGISTRATION',
      successMessage: 'Registration submitted successfully. Thank you.',
      privacyText: 'Your information will be stored securely for administrative coordination.',
      footerText: 'THAIBA GARDEN GROUP OF INSTITUTIONS • REGISTRATION PORTAL'
    },
    closing: {
      endAt: '',
      closedMessage: "Registration for Liqa' Programme is now closed. Thank you for your interest."
    },
    sections: [
      {
        id: 'sec_personal',
        title: 'Personal & contact details',
        description: '',
        condition: null,
        fields: [
          {
            id: 'full_name',
            type: 'text',
            label: 'Full Name',
            placeholder: 'Enter your full name',
            hint: '',
            required: true,
            width: 'half',
            options: [],
            condition: null
          },
          {
            id: 'email',
            type: 'email',
            label: 'Email Address',
            placeholder: 'name@example.com',
            hint: '',
            required: true,
            width: 'half',
            options: [],
            condition: null
          },
          {
            id: 'phone',
            type: 'tel',
            label: 'Phone Number',
            placeholder: 'Enter mobile number',
            hint: '',
            required: true,
            width: 'half',
            inputMode: 'tel',
            options: [],
            condition: null
          },
          {
            id: 'whatsapp',
            type: 'tel',
            label: 'WhatsApp Number',
            placeholder: 'Enter WhatsApp number',
            hint: '',
            required: true,
            width: 'half',
            inputMode: 'tel',
            sameAsField: 'phone',
            sameAsLabel: 'Same as Phone',
            options: [],
            condition: null
          }
        ]
      },
      {
        id: 'sec_location',
        title: 'Location details',
        description: '',
        condition: null,
        fields: [
          {
            id: 'pin',
            type: 'text',
            label: 'PIN code',
            placeholder: '6-digit PIN',
            hint: 'Enter 6-digit PIN to auto-detect post offices.',
            required: true,
            width: 'half',
            inputMode: 'numeric',
            pattern: '[0-9]{6}',
            maxLength: 6,
            options: [],
            condition: null
          },
          {
            id: 'post_office',
            type: 'post_office',
            label: 'Post Office',
            placeholder: 'Select post office',
            hint: 'Auto-detected from PIN code.',
            required: true,
            width: 'half',
            pinLookupField: 'pin',
            options: [],
            condition: null
          },
          {
            id: 'state',
            type: 'select',
            label: 'State',
            placeholder: 'Select state',
            hint: '',
            required: true,
            width: 'half',
            options: [
              'KERALA', 'TAMIL NADU', 'KARNATAKA', 'ANDHRA PRADESH', 'TELANGANA',
              'GOA', 'MAHARASHTRA', 'GUJARAT', 'RAJASTHAN', 'MADHYA PRADESH',
              'UTTAR PRADESH', 'BIHAR', 'JHARKHAND', 'WEST BENGAL', 'ODISHA',
              'ASSAM', 'DELHI', 'PUNJAB', 'HARYANA', 'HIMACHAL PRADESH',
              'UTTARAKHAND', 'CHHATTISGARH', 'OTHER'
            ],
            condition: null
          },
          {
            id: 'district',
            type: 'dependent_select',
            label: 'District',
            placeholder: 'Select district',
            hint: 'Choose your state first to view its districts.',
            required: true,
            width: 'half',
            parentFieldId: 'state',
            options: [],
            condition: null
          },
          {
            id: 'place',
            type: 'text',
            label: 'Place',
            placeholder: 'Enter place / locality',
            hint: '',
            required: true,
            width: 'full',
            options: [],
            condition: null
          }
        ]
      },
      {
        id: 'sec_institution',
        title: 'Institutional details',
        description: '',
        condition: null,
        fields: [
          {
            id: 'department',
            type: 'select',
            label: 'Department',
            placeholder: 'Select department',
            hint: '',
            required: true,
            width: 'half',
            options: [
              'DIRECTORATE',
              'COLLEGE OF INTEGRATED STUDIES',
              'MODEL ACADEMY',
              'MORAL ACADEMY',
              'GROUP OF SCHOOLS',
              'DAWRA AL HADITH',
              'QURANIC SCHOOLS',
              'COHI'
            ],
            condition: null
          },
          {
            id: 'institution',
            type: 'dependent_select',
            label: 'Institution',
            placeholder: 'Select institution',
            hint: '',
            required: true,
            width: 'half',
            parentFieldId: 'department',
            options: [],
            condition: {
              mode: 'all',
              rules: [
                { fieldId: 'department', operator: 'not_equals', value: 'DIRECTORATE' },
                { fieldId: 'department', operator: 'not_equals', value: 'MORAL ACADEMY' }
              ]
            }
          },
          {
            id: 'moral_unit',
            type: 'radio',
            label: 'TMA Office / Division',
            placeholder: '',
            hint: '',
            required: true,
            width: 'full',
            options: ['TMA OFFICE', 'DIVISION'],
            condition: {
              mode: 'all',
              rules: [{ fieldId: 'department', operator: 'equals', value: 'MORAL ACADEMY' }]
            }
          },
          {
            id: 'moral_division',
            type: 'select',
            label: 'Division',
            placeholder: 'Select division',
            hint: '',
            required: true,
            width: 'half',
            options: MORAL_DIVISIONS.slice(),
            condition: {
              mode: 'all',
              rules: [
                { fieldId: 'department', operator: 'equals', value: 'MORAL ACADEMY' },
                { fieldId: 'moral_unit', operator: 'equals', value: 'DIVISION' }
              ]
            }
          },
          {
            id: 'designation',
            type: 'dependent_select',
            label: 'Designation',
            placeholder: 'Select designation',
            hint: '',
            required: true,
            width: 'half',
            parentFieldId: 'department',
            options: [],
            condition: {
              mode: 'any',
              rules: [
                { fieldId: 'department', operator: 'not_equals', value: 'MORAL ACADEMY' },
                { fieldId: 'moral_unit', operator: 'is_not_empty', value: '' }
              ]
            }
          },
          {
            id: 'tgi_id',
            type: 'text',
            label: 'TGI ID',
            placeholder: 'Enter TGI ID (optional)',
            hint: '',
            required: false,
            width: 'half',
            options: [],
            condition: null
          }
        ]
      },
      {
        id: 'sec_liqa',
        title: "Liqa' Programme & Hospitality",
        description: '',
        condition: null,
        fields: [
          {
            id: 'attending_liqa',
            type: 'radio',
            label: "Are you coming to Liqa' Programme?",
            placeholder: '',
            hint: '',
            required: true,
            width: 'full',
            options: ['YES', 'NO'],
            condition: null
          },
          {
            id: 'food_preference',
            type: 'radio',
            label: 'Food preference',
            placeholder: '',
            hint: '',
            required: true,
            width: 'half',
            options: ['VEG', 'NON-VEG'],
            condition: {
              mode: 'all',
              rules: [{ fieldId: 'attending_liqa', operator: 'equals', value: 'YES' }]
            }
          },
          {
            id: 'with_family',
            type: 'radio',
            label: 'Travelling with family?',
            placeholder: '',
            hint: '',
            required: true,
            width: 'half',
            defaultValue: 'NO',
            options: ['NO', 'YES'],
            condition: {
              mode: 'all',
              rules: [{ fieldId: 'attending_liqa', operator: 'equals', value: 'YES' }]
            }
          },
          {
            id: 'male_members',
            type: 'number',
            label: 'Male',
            placeholder: '0',
            hint: '',
            required: true,
            width: 'half',
            min: 0,
            defaultValue: '0',
            options: [],
            condition: {
              mode: 'all',
              rules: [
                { fieldId: 'attending_liqa', operator: 'equals', value: 'YES' },
                { fieldId: 'with_family', operator: 'equals', value: 'YES' }
              ]
            }
          },
          {
            id: 'female_members',
            type: 'number',
            label: 'Female',
            placeholder: '0',
            hint: '',
            required: true,
            width: 'half',
            min: 0,
            defaultValue: '0',
            options: [],
            condition: {
              mode: 'all',
              rules: [
                { fieldId: 'attending_liqa', operator: 'equals', value: 'YES' },
                { fieldId: 'with_family', operator: 'equals', value: 'YES' }
              ]
            }
          },
          {
            id: 'adult_members',
            type: 'number',
            label: 'Adults',
            placeholder: '0',
            hint: '',
            required: true,
            width: 'half',
            min: 0,
            defaultValue: '0',
            options: [],
            condition: {
              mode: 'all',
              rules: [
                { fieldId: 'attending_liqa', operator: 'equals', value: 'YES' },
                { fieldId: 'with_family', operator: 'equals', value: 'YES' }
              ]
            }
          },
          {
            id: 'child_members',
            type: 'number',
            label: 'Children',
            placeholder: '0',
            hint: '',
            required: true,
            width: 'half',
            min: 0,
            defaultValue: '0',
            options: [],
            condition: {
              mode: 'all',
              rules: [
                { fieldId: 'attending_liqa', operator: 'equals', value: 'YES' },
                { fieldId: 'with_family', operator: 'equals', value: 'YES' }
              ]
            }
          },
          {
            id: 'family_total',
            type: 'number',
            label: 'Total members',
            placeholder: '0',
            hint: 'Auto-calculated from Male + Female / Adults + Children.',
            required: true,
            width: 'full',
            min: 1,
            defaultValue: '0',
            readOnly: true,
            autoSumPair: true,
            options: [],
            condition: {
              mode: 'all',
              rules: [
                { fieldId: 'attending_liqa', operator: 'equals', value: 'YES' },
                { fieldId: 'with_family', operator: 'equals', value: 'YES' }
              ]
            }
          }
        ]
      },
      {
        id: 'sec_travel',
        title: 'Travel schedule',
        description: 'Programme Venue: THAIBA BAGHAIT CAMPUS',
        condition: {
          mode: 'all',
          rules: [{ fieldId: 'attending_liqa', operator: 'equals', value: 'YES' }]
        },
        fields: [
          {
            id: 'at_main_campus',
            type: 'radio',
            label: 'Are you at Main Campus (Thaiba Baghait Campus)?',
            placeholder: '',
            hint: 'Select YES if you are already staying/located at the main campus.',
            required: true,
            width: 'full',
            defaultValue: 'NO',
            options: ['NO', 'YES'],
            condition: null
          },
          {
            id: 'arrival_date',
            type: 'date',
            label: 'Arrival date',
            placeholder: '',
            hint: '',
            required: true,
            width: 'half',
            options: [],
            condition: {
              mode: 'all',
              rules: [{ fieldId: 'at_main_campus', operator: 'equals', value: 'NO' }]
            }
          },
          {
            id: 'arrival_time',
            type: 'time',
            label: 'Arrival time',
            placeholder: '',
            hint: '',
            required: true,
            width: 'half',
            options: [],
            condition: {
              mode: 'all',
              rules: [{ fieldId: 'at_main_campus', operator: 'equals', value: 'NO' }]
            }
          },
          {
            id: 'departure_date',
            type: 'date',
            label: 'Departure date',
            placeholder: '',
            hint: '',
            required: true,
            width: 'half',
            minFromField: 'arrival_date',
            options: [],
            condition: {
              mode: 'all',
              rules: [{ fieldId: 'at_main_campus', operator: 'equals', value: 'NO' }]
            }
          },
          {
            id: 'departure_time',
            type: 'time',
            label: 'Departure time',
            placeholder: '',
            hint: '',
            required: true,
            width: 'half',
            options: [],
            condition: {
              mode: 'all',
              rules: [{ fieldId: 'at_main_campus', operator: 'equals', value: 'NO' }]
            }
          }
        ]
      }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function uid(prefix) {
    return (prefix || 'item') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  }

  function normalizeCondition(cond) {
    if (!cond || !Array.isArray(cond.rules) || cond.rules.length === 0) return null;
    const rules = cond.rules
      .filter(function (r) { return r && r.fieldId; })
      .map(function (r) {
        return {
          fieldId: String(r.fieldId),
          operator: r.operator || 'equals',
          value: r.value == null ? '' : String(r.value)
        };
      });
    if (!rules.length) return null;
    return {
      mode: cond.mode === 'any' ? 'any' : 'all',
      rules: rules
    };
  }

  function normalizeField(field, fallbackIdx) {
    const f = field && typeof field === 'object' ? field : {};
    const type = f.type || 'text';
    const options = Array.isArray(f.options)
      ? f.options.map(function (o) { return String(o).trim(); }).filter(Boolean)
      : [];
    return {
      id: String(f.id || uid('q_' + (fallbackIdx || 0))),
      type: type,
      label: String(f.label || 'Untitled question'),
      placeholder: f.placeholder == null ? '' : String(f.placeholder),
      hint: f.hint == null ? '' : String(f.hint),
      required: Boolean(f.required),
      width: f.width === 'full' ? 'full' : 'half',
      defaultValue: f.defaultValue == null ? '' : String(f.defaultValue),
      min: f.min !== undefined && f.min !== '' && f.min !== null ? Number(f.min) : undefined,
      max: f.max !== undefined && f.max !== '' && f.max !== null ? Number(f.max) : undefined,
      maxLength: f.maxLength !== undefined && f.maxLength !== '' && f.maxLength !== null ? Number(f.maxLength) : undefined,
      pattern: f.pattern || '',
      inputMode: f.inputMode || '',
      minFromField: f.minFromField || '',
      parentFieldId: f.parentFieldId || '',
      pinLookupField: f.pinLookupField || '',
      sameAsField: f.sameAsField || '',
      sameAsLabel: f.sameAsLabel || '',
      readOnly: Boolean(f.readOnly),
      autoSumPair: Boolean(f.autoSumPair),
      optionsMap: f.optionsMap && typeof f.optionsMap === 'object' ? clone(f.optionsMap) : null,
      options: options,
      condition: normalizeCondition(f.condition)
    };
  }

  function normalizeConfig(raw) {
    const base = clone(DEFAULT_FORM_CONFIG);
    if (!raw || typeof raw !== 'object') return base;
    const b = raw.branding && typeof raw.branding === 'object' ? raw.branding : {};
    const branding = {
      brandmark: String(b.brandmark != null ? b.brandmark : base.branding.brandmark).slice(0, 3) || 'T',
      eyebrow: String(b.eyebrow != null ? b.eyebrow : base.branding.eyebrow),
      title: String(b.title != null ? b.title : base.branding.title),
      subtitle: String(b.subtitle != null ? b.subtitle : base.branding.subtitle),
      submitText: String(b.submitText != null ? b.submitText : base.branding.submitText) || 'SUBMIT REGISTRATION',
      successMessage: String(b.successMessage != null ? b.successMessage : base.branding.successMessage),
      privacyText: String(b.privacyText != null ? b.privacyText : base.branding.privacyText),
      footerText: String(b.footerText != null ? b.footerText : base.branding.footerText)
    };

    const cl = raw.closing && typeof raw.closing === 'object' ? raw.closing : {};
    const closing = {
      endAt: cl.endAt ? String(cl.endAt) : '',
      closedMessage: String(cl.closedMessage != null && cl.closedMessage !== '' ? cl.closedMessage : base.closing.closedMessage)
    };

    const sections = Array.isArray(raw.sections) && raw.sections.length
      ? raw.sections.map(function (sec, sIdx) {
          const s = sec && typeof sec === 'object' ? sec : {};
          return {
            id: String(s.id || uid('sec_' + sIdx)),
            title: String(s.title || 'Untitled section'),
            description: s.description == null ? '' : String(s.description),
            condition: normalizeCondition(s.condition),
            fields: Array.isArray(s.fields)
              ? s.fields.map(function (fld, fIdx) { return normalizeField(fld, fIdx); })
              : []
          };
        })
      : base.sections;

    return {
      version: 3,
      branding: branding,
      closing: closing,
      sections: sections
    };
  }

  function isRegistrationClosed(config) {
    const endAt = config && config.closing && config.closing.endAt;
    if (!endAt) return false;
    const ms = Date.parse(endAt);
    if (!Number.isFinite(ms)) return false;
    return Date.now() >= ms;
  }

  function getDependentOptions(field, parentValue, allValues) {
    if (!field) return [];
    if (!field.optionsMap && field.id === 'designation' && String(parentValue || '').toUpperCase() === 'MORAL ACADEMY') {
      const unit = allValues && allValues['moral_unit'] ? String(allValues['moral_unit']).toUpperCase() : '';
      if (unit === 'TMA OFFICE') return MORAL_TMA_DESIGNATIONS.slice();
      if (unit === 'DIVISION') return MORAL_DIVISION_DESIGNATIONS.slice();
      return [];
    }
    let map = field.optionsMap || null;
    if (!map) {
      if (field.parentFieldId === 'state') map = INDIA_DISTRICTS_BY_STATE;
      else if (field.parentFieldId === 'department') {
        map = field.id === 'designation' ? DESIGNATIONS_BY_DEPARTMENT : INSTITUTIONS_BY_DEPARTMENT;
      }
    }
    if (!map || !parentValue) return [];
    const key = String(parentValue).trim();
    if (Array.isArray(map[key])) return map[key];
    const upper = key.toUpperCase();
    for (const k of Object.keys(map)) {
      if (k.toUpperCase() === upper && Array.isArray(map[k])) return map[k];
    }
    return [];
  }

  function hasNonEmptyValue(val) {
    if (Array.isArray(val)) return val.length > 0;
    return val !== undefined && val !== null && String(val).trim() !== '';
  }

  function matchRule(rule, values, visibleFieldIds) {
    if (!rule || !rule.fieldId) return true;
    if (visibleFieldIds && !visibleFieldIds.has(rule.fieldId)) return false;

    const rawVal = values ? values[rule.fieldId] : undefined;
    const op = rule.operator || 'equals';
    const target = rule.value == null ? '' : String(rule.value);

    if (op === 'is_empty') return !hasNonEmptyValue(rawVal);
    if (op === 'is_not_empty') return hasNonEmptyValue(rawVal);

    if (Array.isArray(rawVal)) {
      const normalized = rawVal.map(function (x) { return String(x); });
      if (op === 'equals') return normalized.includes(target);
      if (op === 'not_equals') return normalized.length > 0 && !normalized.includes(target);
      if (op === 'contains') {
        const t = target.toLowerCase();
        return normalized.some(function (x) { return x.toLowerCase().includes(t); });
      }
      return false;
    }

    const strVal = rawVal == null ? '' : String(rawVal);
    if (op === 'equals') return strVal === target;
    if (op === 'not_equals') return strVal !== '' && strVal !== target;
    if (op === 'contains') return strVal.toLowerCase().includes(target.toLowerCase());
    return false;
  }

  function evaluateCondition(condition, values, visibleFieldIds) {
    if (!condition || !Array.isArray(condition.rules) || !condition.rules.length) {
      return true;
    }
    const mode = condition.mode === 'any' ? 'any' : 'all';
    if (mode === 'any') {
      return condition.rules.some(function (r) { return matchRule(r, values, visibleFieldIds); });
    }
    return condition.rules.every(function (r) { return matchRule(r, values, visibleFieldIds); });
  }

  function computeVisibility(config, values) {
    const visibleSectionIds = new Set();
    const visibleFieldIds = new Set();

    for (let pass = 0; pass < 8; pass++) {
      let changed = false;
      const nextSections = new Set();
      const nextFields = new Set();

      (config.sections || []).forEach(function (sec) {
        const secVisible = evaluateCondition(sec.condition, values, visibleFieldIds);
        if (secVisible) {
          nextSections.add(sec.id);
          (sec.fields || []).forEach(function (fld) {
            if (evaluateCondition(fld.condition, values, visibleFieldIds)) {
              nextFields.add(fld.id);
            }
          });
        }
      });

      if (nextSections.size !== visibleSectionIds.size || nextFields.size !== visibleFieldIds.size) {
        changed = true;
      } else {
        for (const id of nextSections) if (!visibleSectionIds.has(id)) changed = true;
        for (const id of nextFields) if (!visibleFieldIds.has(id)) changed = true;
      }

      visibleSectionIds.clear();
      nextSections.forEach(function (id) { visibleSectionIds.add(id); });
      visibleFieldIds.clear();
      nextFields.forEach(function (id) { visibleFieldIds.add(id); });

      if (!changed) break;
    }

    return { visibleSectionIds: visibleSectionIds, visibleFieldIds: visibleFieldIds };
  }

  function flattenFields(config) {
    const list = [];
    (config.sections || []).forEach(function (sec) {
      (sec.fields || []).forEach(function (fld) {
        list.push({ section: sec, field: fld });
      });
    });
    return list;
  }

  function formatAnswer(val) {
    if (Array.isArray(val)) return val.join(', ');
    if (val === undefined || val === null) return '';
    return String(val);
  }

  async function fetchLiveFormConfig(client) {
    if (!client) return clone(DEFAULT_FORM_CONFIG);
    try {
      const res = await client
        .from('form_configs')
        .select('config, updated_at')
        .eq('id', 'default')
        .maybeSingle();
      if (res.error || !res.data || !res.data.config) {
        return clone(DEFAULT_FORM_CONFIG);
      }
      return normalizeConfig(res.data.config);
    } catch (_err) {
      return clone(DEFAULT_FORM_CONFIG);
    }
  }

  const pinCache = new Map();

  async function lookupPostOfficesByPin(pin) {
    const clean = String(pin || '').trim();
    if (!/^\d{6}$/.test(clean)) return { status: 'invalid', offices: [], state: '', district: '' };
    if (pinCache.has(clean)) return pinCache.get(clean);
    try {
      const res = await fetch('https://api.postalpincode.in/pincode/' + clean);
      if (!res.ok) return { status: 'error', offices: [], state: '', district: '' };
      const data = await res.json();
      const entry = Array.isArray(data) ? data[0] : null;
      if (!entry || entry.Status !== 'Success' || !Array.isArray(entry.PostOffice) || !entry.PostOffice.length) {
        const notFound = { status: 'not_found', offices: [], state: '', district: '' };
        pinCache.set(clean, notFound);
        return notFound;
      }
      const seen = new Set();
      const offices = [];
      entry.PostOffice.forEach(function (po) {
        if (po && po.Name && !seen.has(po.Name)) {
          seen.add(po.Name);
          offices.push(po.Name);
        }
      });
      const first = entry.PostOffice[0] || {};
      const out = {
        status: 'ok',
        offices: offices,
        state: first.State ? String(first.State).toUpperCase() : '',
        district: first.District ? String(first.District) : ''
      };
      pinCache.set(clean, out);
      return out;
    } catch (_err) {
      return { status: 'error', offices: [], state: '', district: '' };
    }
  }

  function computeFamilyTotal(values, changedId) {
    const m = Math.max(0, Number(values.male_members || 0));
    const f = Math.max(0, Number(values.female_members || 0));
    const a = Math.max(0, Number(values.adult_members || 0));
    const c = Math.max(0, Number(values.child_members || 0));
    const genderSum = m + f;
    const ageSum = a + c;

    if (changedId === 'adult_members' || changedId === 'child_members') {
      if (genderSum === 0 || ageSum === genderSum) return ageSum;
      return Math.max(genderSum, ageSum);
    }
    if (genderSum > 0) return genderSum;
    return ageSum;
  }

  global.ThaibaForm = {
    DEFAULT_FORM_CONFIG: DEFAULT_FORM_CONFIG,
    INDIA_DISTRICTS_BY_STATE: INDIA_DISTRICTS_BY_STATE,
    INSTITUTIONS_BY_DEPARTMENT: INSTITUTIONS_BY_DEPARTMENT,
    DESIGNATIONS_BY_DEPARTMENT: DESIGNATIONS_BY_DEPARTMENT,
    MORAL_DIVISIONS: MORAL_DIVISIONS,
    MORAL_TMA_DESIGNATIONS: MORAL_TMA_DESIGNATIONS,
    MORAL_DIVISION_DESIGNATIONS: MORAL_DIVISION_DESIGNATIONS,
    LEGACY_FIELDS: LEGACY_FIELDS,
    NUMBER_LEGACY_FIELDS: NUMBER_LEGACY_FIELDS,
    clone: clone,
    uid: uid,
    normalizeConfig: normalizeConfig,
    isRegistrationClosed: isRegistrationClosed,
    getDependentOptions: getDependentOptions,
    lookupPostOfficesByPin: lookupPostOfficesByPin,
    computeFamilyTotal: computeFamilyTotal,
    evaluateCondition: evaluateCondition,
    computeVisibility: computeVisibility,
    flattenFields: flattenFields,
    formatAnswer: formatAnswer,
    fetchLiveFormConfig: fetchLiveFormConfig
  };
})(window);
