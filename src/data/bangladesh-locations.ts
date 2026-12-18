/**
 * The 64 districts and 503 upazilas of Bangladesh as of July 2026, plus the big cities.
 * Compared with github.com/nuhil/bangladesh-geocode and Wikipedia's list of upazilas.
 * The names are stored with people and requests, so renaming one needs a data migration.
 */

export type District = {
  name: string;
  division: string;
  cities: string[];
};

export const DIVISIONS = [
  'Dhaka',
  'Chittagong',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Sylhet',
  'Rangpur',
  'Mymensingh',
] as const;

export type Division = (typeof DIVISIONS)[number];

export const DISTRICTS: District[] = [
  // Dhaka Division
  { name: 'Dhaka', division: 'Dhaka', cities: ['Dhaka City', 'Dhamrai', 'Dohar', 'Keraniganj', 'Nawabganj', 'Savar'] },
  { name: 'Gazipur', division: 'Dhaka', cities: ['Gazipur Sadar', 'Kaliakair', 'Kaliganj', 'Kapasia', 'Sreepur'] },
  { name: 'Narayanganj', division: 'Dhaka', cities: ['Narayanganj Sadar', 'Araihazar', 'Bandar', 'Rupganj', 'Sonargaon'] },
  { name: 'Tangail', division: 'Dhaka', cities: ['Tangail Sadar', 'Basail', 'Bhuapur', 'Delduar', 'Dhanbari', 'Ghatail', 'Gopalpur', 'Kalihati', 'Madhupur', 'Mirzapur', 'Nagarpur', 'Sakhipur'] },
  { name: 'Kishoreganj', division: 'Dhaka', cities: ['Kishoreganj Sadar', 'Austagram', 'Bajitpur', 'Bhairab', 'Hossainpur', 'Itna', 'Karimganj', 'Katiadi', 'Kuliarchar', 'Mithamain', 'Nikli', 'Pakundia', 'Tarail'] },
  { name: 'Manikganj', division: 'Dhaka', cities: ['Manikganj Sadar', 'Daulatpur', 'Ghior', 'Harirampur', 'Saturia', 'Shivalaya', 'Singair'] },
  { name: 'Munshiganj', division: 'Dhaka', cities: ['Munshiganj Sadar', 'Gazaria', 'Lohajang', 'Sirajdikhan', 'Sreenagar', 'Tongibari'] },
  { name: 'Narsingdi', division: 'Dhaka', cities: ['Narsingdi Sadar', 'Belabo', 'Monohardi', 'Palash', 'Raipura', 'Shibpur'] },
  { name: 'Faridpur', division: 'Dhaka', cities: ['Faridpur Sadar', 'Alfadanga', 'Bhanga', 'Boalmari', 'Charbhadrasan', 'Madhukhali', 'Nagarkanda', 'Sadarpur', 'Saltha'] },
  { name: 'Gopalganj', division: 'Dhaka', cities: ['Gopalganj Sadar', 'Kashiani', 'Kotalipara', 'Muksudpur', 'Tungipara'] },
  { name: 'Madaripur', division: 'Dhaka', cities: ['Madaripur Sadar', 'Dasar', 'Kalkini', 'Rajoir', 'Shibchar'] },
  { name: 'Rajbari', division: 'Dhaka', cities: ['Rajbari Sadar', 'Baliakandi', 'Goalandaghat', 'Kalukhali', 'Pangsha'] },
  { name: 'Shariatpur', division: 'Dhaka', cities: ['Shariatpur Sadar', 'Bhedarganj', 'Damudya', 'Gosairhat', 'Naria', 'Zajira'] },

  // Chittagong Division
  { name: 'Chittagong', division: 'Chittagong', cities: ['Chittagong City', 'Anwara', 'Banshkhali', 'Boalkhali', 'Chandanaish', 'Fatikchhari', 'Fatikchhari North', 'Hathazari', 'Karnaphuli', 'Lohagara', 'Mirsharai', 'Patiya', 'Rangunia', 'Raozan', 'Sandwip', 'Satkania', 'Sitakunda'] },
  { name: "Cox's Bazar", division: 'Chittagong', cities: ["Cox's Bazar Sadar", 'Chakaria', 'Eidgaon', 'Kutubdia', 'Maheshkhali', 'Matamuhuri', 'Pekua', 'Ramu', 'Teknaf', 'Ukhia'] },
  { name: 'Comilla', division: 'Chittagong', cities: ['Comilla Sadar', 'Bangra', 'Barura', 'Brahmanpara', 'Burichang', 'Chandina', 'Chauddagram', 'Comilla Sadar Dakshin', 'Daudkandi', 'Debidwar', 'Homna', 'Laksam', 'Lalmai', 'Meghna', 'Monohorgonj', 'Muradnagar', 'Nangalkot', 'Titas'] },
  { name: 'Feni', division: 'Chittagong', cities: ['Feni Sadar', 'Chhagalnaiya', 'Daganbhuiyan', 'Fulgazi', 'Parshuram', 'Sonagazi'] },
  { name: 'Brahmanbaria', division: 'Chittagong', cities: ['Brahmanbaria Sadar', 'Akhaura', 'Ashuganj', 'Bancharampur', 'Bijoynagar', 'Kasba', 'Nabinagar', 'Nasirnagar', 'Sarail'] },
  { name: 'Rangamati', division: 'Chittagong', cities: ['Rangamati Sadar', 'Bagaichhari', 'Barkal', 'Belaichhari', 'Juraichhari', 'Kaptai', 'Kawkhali', 'Langadu', 'Naniarchar', 'Rajasthali'] },
  { name: 'Khagrachhari', division: 'Chittagong', cities: ['Khagrachhari Sadar', 'Dighinala', 'Guimara', 'Lakshmichhari', 'Mahalchhari', 'Manikchhari', 'Matiranga', 'Panchhari', 'Ramgarh'] },
  { name: 'Bandarban', division: 'Chittagong', cities: ['Bandarban Sadar', 'Alikadam', 'Lama', 'Naikhongchhari', 'Rowangchhari', 'Ruma', 'Thanchi'] },
  { name: 'Noakhali', division: 'Chittagong', cities: ['Noakhali Sadar', 'Begumganj', 'Chatkhil', 'Companiganj', 'Hatiya', 'Kabirhat', 'Senbagh', 'Sonaimuri', 'Subarnachar'] },
  { name: 'Lakshmipur', division: 'Chittagong', cities: ['Lakshmipur Sadar', 'Chandraganj', 'Kamalnagar', 'Raipur', 'Ramganj', 'Ramgati'] },
  { name: 'Chandpur', division: 'Chittagong', cities: ['Chandpur Sadar', 'Faridganj', 'Haimchar', 'Haziganj', 'Kachua', 'Matlab Dakshin', 'Matlab Uttar', 'Shahrasti'] },

  // Rajshahi Division
  { name: 'Rajshahi', division: 'Rajshahi', cities: ['Rajshahi City', 'Bagha', 'Bagmara', 'Charghat', 'Durgapur', 'Godagari', 'Mohanpur', 'Paba', 'Puthia', 'Tanore'] },
  { name: 'Bogra', division: 'Rajshahi', cities: ['Bogra Sadar', 'Adamdighi', 'Dhunat', 'Dhupchanchia', 'Gabtali', 'Kahaloo', 'Mokamtola', 'Nandigram', 'Sariakandi', 'Shajahanpur', 'Sherpur', 'Shibganj', 'Sonatala'] },
  { name: 'Pabna', division: 'Rajshahi', cities: ['Pabna Sadar', 'Atgharia', 'Bera', 'Bhangura', 'Chatmohar', 'Faridpur', 'Ishwardi', 'Santhia', 'Sujanagar'] },
  { name: 'Natore', division: 'Rajshahi', cities: ['Natore Sadar', 'Bagatipara', 'Baraigram', 'Gurudaspur', 'Lalpur', 'Naldanga', 'Singra'] },
  { name: 'Sirajganj', division: 'Rajshahi', cities: ['Sirajganj Sadar', 'Belkuchi', 'Chauhali', 'Kamarkhanda', 'Kazipur', 'Raiganj', 'Shahjadpur', 'Tarash', 'Ullahpara'] },
  { name: 'Naogaon', division: 'Rajshahi', cities: ['Naogaon Sadar', 'Atrai', 'Badalgachhi', 'Dhamoirhat', 'Manda', 'Mohadevpur', 'Niamatpur', 'Patnitala', 'Porsha', 'Raninagar', 'Sapahar'] },
  { name: 'Chapainawabganj', division: 'Rajshahi', cities: ['Chapainawabganj Sadar', 'Bholahat', 'Gomastapur', 'Nachole', 'Shibganj'] },
  { name: 'Joypurhat', division: 'Rajshahi', cities: ['Joypurhat Sadar', 'Akkelpur', 'Kalai', 'Khetlal', 'Panchbibi'] },

  // Khulna Division
  { name: 'Khulna', division: 'Khulna', cities: ['Khulna City', 'Batiaghata', 'Dacope', 'Daulatpur', 'Dighalia', 'Dumuria', 'Koyra', 'Paikgachha', 'Phultala', 'Rupsa', 'Terokhada'] },
  { name: 'Jessore', division: 'Khulna', cities: ['Jessore Sadar', 'Abhaynagar', 'Bagherpara', 'Chaugachha', 'Jhikargachha', 'Keshabpur', 'Manirampur', 'Sharsha'] },
  { name: 'Satkhira', division: 'Khulna', cities: ['Satkhira Sadar', 'Assasuni', 'Debhata', 'Kalaroa', 'Kaliganj', 'Shyamnagar', 'Tala'] },
  { name: 'Bagerhat', division: 'Khulna', cities: ['Bagerhat Sadar', 'Chitalmari', 'Fakirhat', 'Kachua', 'Mollahat', 'Mongla', 'Morrelganj', 'Rampal', 'Sarankhola'] },
  { name: 'Narail', division: 'Khulna', cities: ['Narail Sadar', 'Kalia', 'Lohagara'] },
  { name: 'Magura', division: 'Khulna', cities: ['Magura Sadar', 'Mohammadpur', 'Shalikha', 'Sreepur'] },
  { name: 'Kushtia', division: 'Khulna', cities: ['Kushtia Sadar', 'Bheramara', 'Daulatpur', 'Khoksa', 'Kumarkhali', 'Mirpur'] },
  { name: 'Meherpur', division: 'Khulna', cities: ['Meherpur Sadar', 'Gangni', 'Mujibnagar'] },
  { name: 'Chuadanga', division: 'Khulna', cities: ['Chuadanga Sadar', 'Alamdanga', 'Damurhuda', 'Jibannagar'] },
  { name: 'Jhenaidah', division: 'Khulna', cities: ['Jhenaidah Sadar', 'Harinakunda', 'Kaliganj', 'Kotchandpur', 'Maheshpur', 'Shailkupa'] },

  // Barishal Division
  { name: 'Barishal', division: 'Barishal', cities: ['Barishal City', 'Barishal Sadar', 'Agailjhara', 'Babuganj', 'Bakerganj', 'Banaripara', 'Gaurnadi', 'Hizla', 'Mehendiganj', 'Muladi', 'Wazirpur'] },
  { name: 'Patuakhali', division: 'Barishal', cities: ['Patuakhali Sadar', 'Bauphal', 'Dashmina', 'Dumki', 'Galachipa', 'Kalapara', 'Mirzaganj', 'Rangabali'] },
  { name: 'Bhola', division: 'Barishal', cities: ['Bhola Sadar', 'Borhanuddin', 'Charfasson', 'Daulatkhan', 'Lalmohan', 'Manpura', 'Tazumuddin'] },
  { name: 'Pirojpur', division: 'Barishal', cities: ['Pirojpur Sadar', 'Bhandaria', 'Indurkani', 'Kawkhali', 'Mathbaria', 'Nazirpur', 'Nesarabad'] },
  { name: 'Barguna', division: 'Barishal', cities: ['Barguna Sadar', 'Amtali', 'Bamna', 'Betagi', 'Patharghata', 'Taltali'] },
  { name: 'Jhalokati', division: 'Barishal', cities: ['Jhalokati Sadar', 'Kathalia', 'Nalchity', 'Rajapur'] },

  // Sylhet Division
  { name: 'Sylhet', division: 'Sylhet', cities: ['Sylhet City', 'Sylhet Sadar', 'Balaganj', 'Beanibazar', 'Bishwanath', 'Companiganj', 'Dakshin Surma', 'Fenchuganj', 'Golapganj', 'Gowainghat', 'Jaintiapur', 'Kanaighat', 'Osmani Nagar', 'Zakiganj'] },
  { name: 'Moulvibazar', division: 'Sylhet', cities: ['Moulvibazar Sadar', 'Barlekha', 'Juri', 'Kamalganj', 'Kulaura', 'Rajnagar', 'Sreemangal'] },
  { name: 'Habiganj', division: 'Sylhet', cities: ['Habiganj Sadar', 'Ajmiriganj', 'Bahubal', 'Baniachang', 'Chunarughat', 'Lakhai', 'Madhabpur', 'Nabiganj', 'Sayestaganj'] },
  { name: 'Sunamganj', division: 'Sylhet', cities: ['Sunamganj Sadar', 'Bishwambarpur', 'Chhatak', 'Derai', 'Dharampasha', 'Dowarabazar', 'Jagannathpur', 'Jamalganj', 'Madhyanagar', 'Shalla', 'Shantiganj', 'Tahirpur'] },

  // Rangpur Division
  { name: 'Rangpur', division: 'Rangpur', cities: ['Rangpur City', 'Rangpur Sadar', 'Badarganj', 'Gangachara', 'Kaunia', 'Mithapukur', 'Pirgachha', 'Pirganj', 'Taraganj'] },
  { name: 'Dinajpur', division: 'Rangpur', cities: ['Dinajpur Sadar', 'Biral', 'Birampur', 'Birganj', 'Bochaganj', 'Chirirbandar', 'Fulbari', 'Ghoraghat', 'Hakimpur', 'Kaharole', 'Khansama', 'Nawabganj', 'Parbatipur'] },
  { name: 'Kurigram', division: 'Rangpur', cities: ['Kurigram Sadar', 'Bhurungamari', 'Char Rajibpur', 'Chilmari', 'Nageshwari', 'Phulbari', 'Rajarhat', 'Raomari', 'Ulipur'] },
  { name: 'Gaibandha', division: 'Rangpur', cities: ['Gaibandha Sadar', 'Fulchhari', 'Gobindaganj', 'Palashbari', 'Sadullapur', 'Saghatta', 'Sundarganj'] },
  { name: 'Lalmonirhat', division: 'Rangpur', cities: ['Lalmonirhat Sadar', 'Aditmari', 'Hatibandha', 'Kaliganj', 'Patgram'] },
  { name: 'Nilphamari', division: 'Rangpur', cities: ['Nilphamari Sadar', 'Dimla', 'Domar', 'Jaldhaka', 'Kishoreganj', 'Saidpur'] },
  { name: 'Panchagarh', division: 'Rangpur', cities: ['Panchagarh Sadar', 'Atwari', 'Boda', 'Debiganj', 'Tetulia'] },
  { name: 'Thakurgaon', division: 'Rangpur', cities: ['Thakurgaon Sadar', 'Baliadangi', 'Bhully', 'Haripur', 'Pirganj', 'Ranisankail', 'Ruhia'] },

  // Mymensingh Division
  { name: 'Mymensingh', division: 'Mymensingh', cities: ['Mymensingh Sadar', 'Bhaluka', 'Dhobaura', 'Fulbaria', 'Gaffargaon', 'Gauripur', 'Haluaghat', 'Ishwarganj', 'Muktagachha', 'Nandail', 'Phulpur', 'South Gafargaon', 'Tarakanda', 'Trishal'] },
  { name: 'Jamalpur', division: 'Mymensingh', cities: ['Jamalpur Sadar', 'Bakshiganj', 'Dewanganj', 'Islampur', 'Madarganj', 'Melandaha', 'Sarishabari'] },
  { name: 'Netrokona', division: 'Mymensingh', cities: ['Netrokona Sadar', 'Atpara', 'Barhatta', 'Durgapur', 'Kalmakanda', 'Kendua', 'Khaliajuri', 'Madan', 'Mohanganj', 'Purbadhala'] },
  { name: 'Sherpur', division: 'Mymensingh', cities: ['Sherpur Sadar', 'Jhenaigati', 'Nakla', 'Nalitabari', 'Sreebardi'] },
];

/** Official or older names people may search for instead of the ones in our lists. */
const OTHER_NAMES: Record<string, string> = {
  Barishal: 'Barisal',
  Bogra: 'Bogura',
  Chapainawabganj: 'Chapai Nawabganj',
  Chittagong: 'Chattogram',
  Comilla: 'Cumilla',
  'Comilla Sadar': 'Cumilla Adarsha Sadar',
  Indurkani: 'Zianagar',
  Jessore: 'Jashore',
  Jhalokati: 'Jhalakathi',
  Nesarabad: 'Swarupkathi',
  Netrokona: 'Netrakona',
  Raomari: 'Roumari',
  Shantiganj: 'Dakshin Sunamganj',
  'South Gafargaon': 'Dakshin Gafargaon, Pagla',
};

/** "Cumilla" for Comilla, "Chattogram City" for Chittagong City. */
export function getOtherName(name: string): string | undefined {
  if (OTHER_NAMES[name]) {
    return OTHER_NAMES[name];
  }
  const [firstWord, ...rest] = name.split(' ');
  const otherName = OTHER_NAMES[firstWord];
  return otherName && [otherName, ...rest].join(' ');
}

/** Get districts by division */
export function getDistrictsByDivision(division: Division): District[] {
  return DISTRICTS.filter((d) => d.division === division);
}

/** Get all district names */
export function getDistrictNames(): string[] {
  return DISTRICTS.map((d) => d.name).sort();
}

/** Get cities by district name */
export function getCitiesByDistrict(districtName: string): string[] {
  const district = DISTRICTS.find((d) => d.name === districtName);
  return district?.cities ?? [];
}

/** Find district by name */
export function findDistrict(name: string): District | undefined {
  return DISTRICTS.find((d) => d.name.toLowerCase() === name.toLowerCase());
}
