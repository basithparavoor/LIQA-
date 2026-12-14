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
            label: 'Are you at Main Campus?',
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

  function escapeHtmlText(str) {
    return String(str == null ? '' : str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function buildA4Sections(record, config) {
    const cfg = config || DEFAULT_FORM_CONFIG;
    const answers = (record && record.answers && typeof record.answers === 'object') ? record.answers : {};
    const labelsMeta = (record && record.meta && record.meta.labels) ? record.meta.labels : {};

    function valOf(fid) {
      if (Object.prototype.hasOwnProperty.call(answers, fid)) {
        return formatAnswer(answers[fid]).trim();
      }
      if (record && Object.prototype.hasOwnProperty.call(record, fid) && record[fid] != null) {
        return String(record[fid]).trim();
      }
      return '';
    }

    const usedIds = new Set();
    const sectionsOut = [];

    (cfg.sections || []).forEach(function (sec) {
      const items = [];
      (sec.fields || []).forEach(function (fld) {
        const v = valOf(fld.id);
        if (v !== '') {
          usedIds.add(fld.id);
          items.push({
            id: fld.id,
            label: labelsMeta[fld.id] || fld.label,
            value: v,
            full: fld.width === 'full' && fld.type === 'textarea'
          });
        }
      });

      if (items.length) {
        sectionsOut.push({
          id: sec.id,
          title: sec.title,
          description: sec.description || '',
          items: items
        });
      }
    });

    // Fallback: if record came from a snapshot items array without answers map
    if (!sectionsOut.length && record && Array.isArray(record.items)) {
      const snapItems = record.items
        .filter(function (it) { return it && String(it.value || '').trim() !== ''; })
        .map(function (it, idx) {
          return { id: 'snap_' + idx, label: it.label, value: String(it.value), full: false };
        });
      if (snapItems.length) {
        sectionsOut.push({ id: 'sec_all', title: 'Submitted Information', description: '', items: snapItems });
      }
    } else {
      const extra = [];
      Object.keys(answers).forEach(function (k) {
        if (usedIds.has(k)) return;
        const v = formatAnswer(answers[k]).trim();
        if (v !== '') {
          extra.push({ id: k, label: labelsMeta[k] || k, value: v, full: false });
        }
      });
      LEGACY_FIELDS.forEach(function (k) {
        if (usedIds.has(k) || Object.prototype.hasOwnProperty.call(answers, k)) return;
        const v = valOf(k);
        if (v !== '' && !(NUMBER_LEGACY_FIELDS.has(k) && v === '0')) {
          extra.push({ id: k, label: labelsMeta[k] || k, value: v, full: false });
        }
      });
      if (extra.length) {
        sectionsOut.push({ id: 'sec_extra', title: 'Additional Responses', description: '', items: extra });
      }
    }

    return {
      sections: sectionsOut,
      attending: valOf('attending_liqa').toUpperCase(),
      atMainCampus: valOf('at_main_campus').toUpperCase()
    };
  }

  const QR_GF_EXP = new Uint8Array(512);
  const QR_GF_LOG = new Uint8Array(256);
  (function initQrGf() {
    let x = 1;
    for (let i = 0; i < 255; i += 1) {
      QR_GF_EXP[i] = x;
      QR_GF_LOG[x] = i;
      x <<= 1;
      if (x >= 256) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i += 1) {
      QR_GF_EXP[i] = QR_GF_EXP[i - 255];
    }
  })();

  function qrPolyMul(p1, p2) {
    const out = new Uint8Array(p1.length + p2.length - 1);
    for (let i = 0; i < p1.length; i += 1) {
      if (p1[i] === 0) continue;
      for (let j = 0; j < p2.length; j += 1) {
        if (p2[j] === 0) continue;
        out[i + j] ^= QR_GF_EXP[QR_GF_LOG[p1[i]] + QR_GF_LOG[p2[j]]];
      }
    }
    return out;
  }

  function qrRsCompute(data, ecLen) {
    let gen = new Uint8Array([1]);
    for (let i = 0; i < ecLen; i += 1) {
      gen = qrPolyMul(gen, new Uint8Array([1, QR_GF_EXP[i]]));
    }
    const buf = new Uint8Array(data.length + ecLen);
    buf.set(data, 0);
    for (let i = 0; i < data.length; i += 1) {
      const coef = buf[i];
      if (coef === 0) continue;
      const logCoef = QR_GF_LOG[coef];
      for (let j = 0; j < gen.length; j += 1) {
        if (gen[j] !== 0) {
          buf[i + j] ^= QR_GF_EXP[QR_GF_LOG[gen[j]] + logCoef];
        }
      }
    }
    return buf.slice(data.length);
  }

  function qrBchFormatM(mask) {
    // Error correction Level M uses format indicator bits 00
    const d = mask & 7;
    let rem = d << 10;
    for (let i = 14; i >= 10; i -= 1) {
      if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
    }
    return ((d << 10) | rem) ^ 0x5412;
  }

  function qrMaskBit(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    }
  }

  function qrPenaltyScore(mat, size) {
    let score = 0;
    for (let r = 0; r < size; r += 1) {
      let runR = 1;
      let runC = 1;
      for (let c = 1; c < size; c += 1) {
        if (mat[r][c] === mat[r][c - 1]) runR += 1;
        else { if (runR >= 5) score += 3 + (runR - 5); runR = 1; }
        if (mat[c][r] === mat[c - 1][r]) runC += 1;
        else { if (runC >= 5) score += 3 + (runC - 5); runC = 1; }
      }
      if (runR >= 5) score += 3 + (runR - 5);
      if (runC >= 5) score += 3 + (runC - 5);
    }
    for (let r = 0; r < size - 1; r += 1) {
      for (let c = 0; c < size - 1; c += 1) {
        const v = mat[r][c];
        if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) score += 3;
      }
    }
    let dark = 0;
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (mat[r][c]) dark += 1;
      }
    }
    const pct = (dark * 100) / (size * size);
    const k = Math.floor(Math.abs(pct - 50) / 5);
    return score + k * 10;
  }

  function generateQrMatrix(text) {
    const rawStr = String(text || 'THAIBA');
    const utf8 = typeof TextEncoder !== 'undefined'
      ? Array.from(new TextEncoder().encode(rawStr))
      : Array.from(unescape(encodeURIComponent(rawStr)), function (ch) { return ch.charCodeAt(0) & 0xff; });
    const bytes = utf8.slice(0, 42);

    const specs = [
      { ver: 1, dataCw: 16, ecCw: 10, align: null, rem: 0 },
      { ver: 2, dataCw: 28, ecCw: 16, align: 18, rem: 7 },
      { ver: 3, dataCw: 44, ecCw: 26, align: 22, rem: 7 }
    ];
    let spec = specs[specs.length - 1];
    for (let i = 0; i < specs.length; i += 1) {
      if (bytes.length + 2 <= specs[i].dataCw) {
        spec = specs[i];
        break;
      }
    }

    const bits = [];
    function pushBits(val, len) {
      for (let i = len - 1; i >= 0; i -= 1) bits.push((val >> i) & 1);
    }
    pushBits(4, 4);
    pushBits(bytes.length, 8);
    bytes.forEach(function (b) { pushBits(b, 8); });
    const maxBits = spec.dataCw * 8;
    const termLen = Math.min(4, maxBits - bits.length);
    if (termLen > 0) pushBits(0, termLen);
    while (bits.length % 8 !== 0) bits.push(0);
    let padByte = 0xec;
    while (bits.length < maxBits) {
      pushBits(padByte, 8);
      padByte = padByte === 0xec ? 0x11 : 0xec;
    }

    const dataBytes = new Uint8Array(spec.dataCw);
    for (let i = 0; i < spec.dataCw; i += 1) {
      let b = 0;
      for (let k = 0; k < 8; k += 1) b = (b << 1) | bits[i * 8 + k];
      dataBytes[i] = b;
    }
    const ecBytes = qrRsCompute(dataBytes, spec.ecCw);
    const fullBits = [];
    dataBytes.forEach(function (b) {
      for (let k = 7; k >= 0; k -= 1) fullBits.push((b >> k) & 1);
    });
    ecBytes.forEach(function (b) {
      for (let k = 7; k >= 0; k -= 1) fullBits.push((b >> k) & 1);
    });
    for (let i = 0; i < spec.rem; i += 1) fullBits.push(0);

    const size = spec.ver * 4 + 17;
    const base = Array.from({ length: size }, function () { return new Array(size).fill(null); });
    const isFunc = Array.from({ length: size }, function () { return new Array(size).fill(false); });

    function setFunc(r, c, dark) {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      base[r][c] = Boolean(dark);
      isFunc[r][c] = true;
    }

    function placeFinder(r0, c0) {
      for (let dr = -1; dr <= 7; dr += 1) {
        for (let dc = -1; dc <= 7; dc += 1) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark = inBox && (
            dr === 0 || dr === 6 || dc === 0 || dc === 6
            || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
          );
          setFunc(r, c, dark);
        }
      }
    }

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    if (spec.align !== null) {
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          const dark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setFunc(spec.align + dr, spec.align + dc, dark);
        }
      }
    }

    for (let i = 8; i <= size - 9; i += 1) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }
    setFunc(size - 8, 8, true);

    // Reserve format areas
    for (let i = 0; i <= 8; i += 1) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    for (let i = size - 8; i < size; i += 1) {
      if (!isFunc[8][i]) setFunc(8, i, false);
    }
    for (let i = size - 7; i < size; i += 1) {
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }

    // Place data bits in zig-zag order
    let bitIdx = 0;
    let dir = -1;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < size; step += 1) {
        const r = dir === -1 ? (size - 1 - step) : step;
        for (let k = 0; k < 2; k += 1) {
          const c = right - k;
          if (!isFunc[r][c]) {
            base[r][c] = bitIdx < fullBits.length ? Boolean(fullBits[bitIdx]) : false;
            bitIdx += 1;
          }
        }
      }
      dir = -dir;
    }

    let bestMat = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask += 1) {
      const m = base.map(function (row, r) {
        return row.map(function (val, c) {
          return isFunc[r][c] ? val : (qrMaskBit(mask, r, c) ? !val : val);
        });
      });

      const fmt = qrBchFormatM(mask);
      for (let i = 0; i < 15; i += 1) {
        const bit = Boolean((fmt >> i) & 1);
        // Copy 1 (bit 0 at (8,0) .. bit 14 at (0,8)? Wait: ISO 18004 format string bit 14 is top-left (8,0), bit 0 is (0,8))
        const rev = Boolean((fmt >> (14 - i)) & 1);
        if (i < 6) m[8][i] = rev;
        else if (i === 6) m[8][7] = rev;
        else if (i === 7) m[8][8] = rev;
        else if (i === 8) m[7][8] = rev;
        else m[14 - i][8] = rev;

        // Copy 2 (bit 14 bottom-left (size-1,8) -> bit 8 (size-7,8); bit 7 top-right (8,size-8) -> bit 0 (8,size-1))
        if (i < 7) m[size - 1 - i][8] = rev;
        else m[8][size - 15 + i] = rev;
      }

      const sc = qrPenaltyScore(m, size);
      if (sc < bestScore) {
        bestScore = sc;
        bestMat = m;
      }
    }

    return bestMat;
  }

  function buildQrSvg(text, px) {
    const mat = generateQrMatrix(text);
    const n = mat.length;
    const quiet = 2;
    const vb = n + quiet * 2;
    const sizeAttr = px || 56;
    let pathD = '';
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        if (mat[r][c]) {
          pathD += 'M' + (c + quiet) + ',' + (r + quiet) + 'h1v1h-1z';
        }
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + sizeAttr + '" height="' + sizeAttr + '" viewBox="0 0 ' + vb + ' ' + vb + '" shape-rendering="crispEdges" role="img" aria-label="QR Code for ' + escapeHtmlText(text) + '">'
      + '<rect width="' + vb + '" height="' + vb + '" fill="#ffffff"/>'
      + '<path d="' + pathD + '" fill="#272d32"/>'
      + '</svg>';
  }

  let cachedLogoPromise = null;
  let cachedLogoDataUrl = '';

  function preloadLogoDataUrl(src) {
    const targetSrc = src || 'thaiba-logo.png';
    if (cachedLogoDataUrl) return Promise.resolve(cachedLogoDataUrl);
    if (cachedLogoPromise) return cachedLogoPromise;

    cachedLogoPromise = (async function () {
      try {
        if (typeof fetch !== 'function' || typeof FileReader === 'undefined') return targetSrc;
        const resp = await fetch(targetSrc, { cache: 'force-cache' });
        if (!resp.ok) return targetSrc;
        const blob = await resp.blob();
        const dataUrl = await new Promise(function (resolve) {
          const reader = new FileReader();
          reader.onload = function () { resolve(typeof reader.result === 'string' ? reader.result : targetSrc); };
          reader.onerror = function () { resolve(targetSrc); };
          reader.readAsDataURL(blob);
        });
        if (typeof dataUrl === 'string' && dataUrl.startsWith('data:')) {
          cachedLogoDataUrl = dataUrl;
          return dataUrl;
        }
      } catch (_e) {}
      return targetSrc;
    })();
    return cachedLogoPromise;
  }

  async function waitForPrintImagesAndPrint(containerEl, cleanupFn) {
    if (containerEl && containerEl.querySelectorAll) {
      const imgs = Array.from(containerEl.querySelectorAll('img'));
      await Promise.all(imgs.map(function (img) {
        if (img.complete && img.naturalWidth > 0) {
          return typeof img.decode === 'function' ? img.decode().catch(function () {}) : Promise.resolve();
        }
        return new Promise(function (resolve) {
          const timer = setTimeout(resolve, 1500);
          function done() {
            clearTimeout(timer);
            resolve();
          }
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
        });
      }));
    }
    await new Promise(function (resolve) {
      requestAnimationFrame(function () {
        requestAnimationFrame(resolve);
      });
    });
    window.print();
    if (cleanupFn) setTimeout(cleanupFn, 1400);
  }

  function buildA4SlipHtml(record, config, opts) {
    const cfg = config || DEFAULT_FORM_CONFIG;
    const o = opts || {};
    const logoSrc = o.logoSrc || cachedLogoDataUrl || 'thaiba-logo.png';
    const isDraft = Boolean(o.isDraft || (record && record.session_id && !record.id));
    const refCode = isDraft
      ? ('DRAFT-' + String(record.session_id || '').slice(0, 6).toUpperCase())
      : ((record && record.meta && record.meta.refCode)
        || (record && record.refCode)
        || (record && record.id ? String(record.id).slice(0, 8).toUpperCase() : 'CONFIRMED'));
    const submittedRaw = (record && (record.created_at || record.submittedAt || record.last_active_at || record.started_at)) || new Date().toISOString();
    const submittedStr = new Date(submittedRaw).toLocaleString();
    const editedRaw = record && (record.edited_at || (record.meta && (record.meta.lastEditedByRegistrantAt || record.meta.lastEditedByAdminAt)));
    const editedStr = editedRaw ? new Date(editedRaw).toLocaleString() : '';
    const isCheckedIn = Boolean(record && record.checked_in);
    const checkedInStr = (isCheckedIn && record.checked_in_at) ? new Date(record.checked_in_at).toLocaleString() : '';

    const eyebrow = (record && record.eyebrow) || (cfg.branding && cfg.branding.eyebrow) || 'THAIBA GARDEN GROUP OF INSTITUTIONS';
    const formTitle = (record && record.meta && record.meta.formTitle)
      || (record && record.formTitle)
      || (cfg.branding && cfg.branding.title)
      || 'Registration Slip';

    const structured = buildA4Sections(record, cfg);
    const att = structured.attending || String((record && (record.attending || record.attending_liqa)) || '').toUpperCase();
    const isNotComing = att === 'NO';

    let statusPillHtml = isDraft
      ? '<span class="a4StatusPill notcoming">NOT COMPLETED</span>'
      : '<span class="a4StatusPill confirmed">REGISTERED</span>';
    if (att === 'YES') {
      statusPillHtml = isDraft
        ? '<span class="a4StatusPill notcoming">NOT COMPLETED</span> <span class="a4StatusPill attending">ATTENDING</span>'
        : '<span class="a4StatusPill attending">COMING TO LIQA\'</span>';
    } else if (isNotComing) {
      statusPillHtml = isDraft
        ? '<span class="a4StatusPill notcoming">NOT COMPLETED</span> <span class="a4StatusPill notcoming">NOT ATTENDING</span>'
        : '<span class="a4StatusPill notcoming">NOT ATTENDING</span>';
    }
    if (!isNotComing && structured.atMainCampus === 'YES') {
      statusPillHtml += ' <span class="a4StatusPill maincampus">MAIN CAMPUS</span>';
    }
    if (isCheckedIn) {
      statusPillHtml += ' <span class="a4StatusPill checkedin">&#10003; CHECKED IN</span>';
    }

    const sectionsHtml = structured.sections.map(function (sec, idx) {
      const cellsHtml = sec.items.map(function (it) {
        return '<div class="a4Cell' + (it.full ? ' full' : '') + '">'
          + '<div class="a4CellLbl">' + escapeHtmlText(it.label) + '</div>'
          + '<div class="a4CellVal">' + escapeHtmlText(it.value) + '</div>'
          + '</div>';
      }).join('');

      return '<section class="a4Section">'
        + '<div class="a4SecHead">'
        + '<span class="a4SecNum">' + String(idx + 1).padStart(2, '0') + '</span>'
        + '<span class="a4SecTitle">' + escapeHtmlText(sec.title) + '</span>'
        + (sec.description && !sec.description.toLowerCase().includes('venue:')
            ? '<span class="a4SecDesc">' + escapeHtmlText(sec.description) + '</span>'
            : '')
        + '</div>'
        + '<div class="a4Grid">' + cellsHtml + '</div>'
        + '</section>';
    }).join('');

    const venueHtml = !isNotComing
      ? '<div class="a4VenueLine">&#128205; Programme Venue: <strong>THAIBA BAGHAIT CAMPUS</strong></div>'
      : '';

    const qrValue = refCode;
    const qrHtml = !isDraft
      ? '<div class="a4QrBox">' + buildQrSvg(qrValue, 58) + '<span>' + escapeHtmlText(refCode) + '</span></div>'
      : '';

    const timeLines = [];
    timeLines.push('<div class="a4Time">' + (isDraft ? 'Last active: ' : 'Submitted: ') + escapeHtmlText(submittedStr) + '</div>');
    if (editedStr) {
      timeLines.push('<div class="a4Time">Edited: ' + escapeHtmlText(editedStr) + '</div>');
    }
    if (checkedInStr) {
      timeLines.push('<div class="a4Time a4TimeStrong">Checked in: ' + escapeHtmlText(checkedInStr) + '</div>');
    }

    return '<article class="a4Slip' + (o.pageBreakAfter ? ' a4PageBreak' : '') + '">'
      + '<div class="a4AccentBar"></div>'
      + '<header class="a4Header">'
      + '  <div class="a4BrandLeft">'
      + '    <div class="a4LogoFrame"><img src="' + escapeHtmlText(logoSrc) + '" alt="Thaiba Garden Institutes" /></div>'
      + '    <div>'
      + '      <div class="a4Eyebrow">' + escapeHtmlText(eyebrow) + '</div>'
      + '      <h2 class="a4Title">' + escapeHtmlText(formTitle) + '</h2>'
      +        venueHtml
      + '    </div>'
      + '  </div>'
      + '  <div class="a4HeaderRight">'
      + '    <div class="a4MetaRight">'
      + '      <div class="a4DocTag">' + (isDraft ? 'IN-PROGRESS / NOT COMPLETED' : 'OFFICIAL REGISTRATION RECORD') + '</div>'
      + '      <div class="a4RefCode">Ref: ' + escapeHtmlText(refCode) + '</div>'
      + '      <div class="a4StatusRow">' + statusPillHtml + '</div>'
      +        timeLines.join('')
      + '    </div>'
      +      qrHtml
      + '  </div>'
      + '</header>'
      + '<div class="a4Body">' + sectionsHtml + '</div>'
      + '<footer class="a4Footer">'
      + '  <span>' + escapeHtmlText(eyebrow) + '</span>'
      + '  <span>Ref: ' + escapeHtmlText(refCode) + ' &bull; Printed ' + escapeHtmlText(new Date().toLocaleDateString()) + '</span>'
      + '</footer>'
      + '</article>';
  }

  function getA4StandalonePrintCss() {
    return '@page{size:A4 portrait;margin:10mm 12mm;}'
      + '*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;}'
      + 'body{margin:0;padding:12px;background:#f6f8f5;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#272d32;}'
      + '.a4Slip{max-width:186mm;margin:0 auto;background:#fff;border:1px solid #cdd7ce;border-radius:10px;overflow:hidden;}'
      + '.a4AccentBar{height:5px;background:linear-gradient(90deg,#2a783a,#42a255,#84c87b,#afd37b);}'
      + '.a4Header{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:11px 16px;border-bottom:1.5px solid #dde5dd;background:#fbfdfb;}'
      + '.a4BrandLeft{display:flex;align-items:center;gap:12px;min-width:0;}'
      + '.a4LogoFrame{width:46px;height:54px;padding:4px;border-radius:10px;background:#fff;border:1px solid #dde5dd;flex-shrink:0;display:flex;align-items:center;justify-content:center;}'
      + '.a4LogoFrame img{width:100%;height:100%;object-fit:contain;display:block;}'
      + '.a4Eyebrow{font-size:9px;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;color:#42a255;margin-bottom:2px;}'
      + '.a4Title{margin:0;font-size:15.5px;font-weight:800;letter-spacing:-0.02em;color:#272d32;line-height:1.2;}'
      + '.a4VenueLine{margin-top:4px;font-size:10.5px;color:#2a783a;font-weight:600;}'
      + '.a4HeaderRight{display:flex;align-items:flex-start;gap:10px;flex-shrink:0;}'
      + '.a4MetaRight{text-align:right;flex-shrink:0;}'
      + '.a4QrBox{padding:4px;border:1px solid #cdd7ce;border-radius:8px;background:#fff;text-align:center;flex-shrink:0;}'
      + '.a4QrBox svg{display:block;width:54px;height:54px;}'
      + '.a4QrBox span{display:block;font-size:7.5px;font-weight:800;color:#4f565c;margin-top:2px;letter-spacing:0.4px;}'
      + '.a4DocTag{font-size:8.5px;font-weight:800;letter-spacing:1px;color:#6c747a;margin-bottom:3px;}'
      + '.a4RefCode{display:inline-block;padding:3px 9px;border-radius:999px;background:#eef7ef;border:1px solid #c3dec6;color:#2a783a;font-size:11px;font-weight:800;letter-spacing:0.5px;}'
      + '.a4StatusRow{margin-top:4px;display:flex;justify-content:flex-end;gap:4px;flex-wrap:wrap;}'
      + '.a4StatusPill{display:inline-block;padding:2px 8px;border-radius:999px;font-size:8.5px;font-weight:800;letter-spacing:0.4px;}'
      + '.a4StatusPill.attending,.a4StatusPill.confirmed,.a4StatusPill.maincampus,.a4StatusPill.checkedin{background:#eef7ef;color:#2a783a;border:1px solid #c3dec6;}'
      + '.a4StatusPill.notcoming{background:#fef7e8;color:#8a5600;border:1px solid #f4deb2;}'
      + '.a4Time{margin-top:2px;font-size:9px;color:#6c747a;}'
      + '.a4TimeStrong{color:#2a783a;font-weight:700;}'
      + '.a4Body{padding:10px 16px 12px;}'
      + '.a4Section{margin-bottom:9px;break-inside:avoid;page-break-inside:avoid;}'
      + '.a4Section:last-child{margin-bottom:0;}'
      + '.a4SecHead{display:flex;align-items:center;gap:7px;padding-bottom:4px;margin-bottom:6px;border-bottom:1px solid #e2e8e2;}'
      + '.a4SecNum{font-size:9.5px;font-weight:800;padding:1px 7px;border-radius:999px;background:#eef7ef;color:#2a783a;}'
      + '.a4SecTitle{font-size:11.5px;font-weight:800;color:#272d32;letter-spacing:-0.01em;}'
      + '.a4SecDesc{font-size:9.5px;color:#6c747a;margin-left:auto;}'
      + '.a4Grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px 8px;}'
      + '.a4Cell{padding:5px 8px;border:1px solid #e4ebe4;border-radius:6px;background:#fafcfa;min-width:0;}'
      + '.a4Cell.full{grid-column:1/-1;}'
      + '.a4CellLbl{font-size:8.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:#6c747a;margin-bottom:1px;}'
      + '.a4CellVal{font-size:11px;font-weight:700;color:#272d32;word-break:break-word;line-height:1.3;}'
      + '.a4Footer{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 16px;border-top:1px dashed #cdd7ce;background:#fbfdfb;font-size:9.5px;color:#6c747a;font-weight:600;}'
      + '@media print{body{padding:0;background:#fff;}.a4Slip{border-radius:0;border:1px solid #cdd7ce;max-width:100%;}}';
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
    fetchLiveFormConfig: fetchLiveFormConfig,
    buildA4Sections: buildA4Sections,
    buildA4SlipHtml: buildA4SlipHtml,
    buildQrSvg: buildQrSvg,
    preloadLogoDataUrl: preloadLogoDataUrl,
    waitForPrintImagesAndPrint: waitForPrintImagesAndPrint,
    getA4StandalonePrintCss: getA4StandalonePrintCss
  };
})(window);
