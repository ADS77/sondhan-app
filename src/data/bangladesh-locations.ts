/**
 * Bangladesh Districts and Cities/Upazilas
 * Used for location selection in registration and profile forms.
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
  { name: 'Dhaka', division: 'Dhaka', cities: ['Dhaka City', 'Savar', 'Keraniganj', 'Dhamrai', 'Nawabganj', 'Dohar'] },
  { name: 'Gazipur', division: 'Dhaka', cities: ['Gazipur Sadar', 'Kaliakair', 'Kapasia', 'Sreepur', 'Kaliganj'] },
  { name: 'Narayanganj', division: 'Dhaka', cities: ['Narayanganj Sadar', 'Araihazar', 'Bandar', 'Rupganj', 'Sonargaon'] },
  { name: 'Tangail', division: 'Dhaka', cities: ['Tangail Sadar', 'Basail', 'Bhuapur', 'Delduar', 'Ghatail', 'Gopalpur', 'Kalihati', 'Madhupur', 'Mirzapur', 'Nagarpur', 'Sakhipur'] },
  { name: 'Kishoreganj', division: 'Dhaka', cities: ['Kishoreganj Sadar', 'Austagram', 'Bajitpur', 'Bhairab', 'Hossainpur', 'Itna', 'Karimganj', 'Katiadi', 'Kuliarchar', 'Mithamain', 'Nikli', 'Pakundia', 'Tarail'] },
  { name: 'Manikganj', division: 'Dhaka', cities: ['Manikganj Sadar', 'Daulatpur', 'Ghior', 'Harirampur', 'Saturia', 'Shivalaya', 'Singair'] },
  { name: 'Munshiganj', division: 'Dhaka', cities: ['Munshiganj Sadar', 'Gazaria', 'Lohajang', 'Sirajdikhan', 'Sreenagar', 'Tongibari'] },
  { name: 'Narsingdi', division: 'Dhaka', cities: ['Narsingdi Sadar', 'Belabo', 'Monohardi', 'Palash', 'Raipura', 'Shibpur'] },
  { name: 'Faridpur', division: 'Dhaka', cities: ['Faridpur Sadar', 'Alfadanga', 'Bhanga', 'Boalmari', 'Charbhadrasan', 'Madhukhali', 'Nagarkanda', 'Sadarpur', 'Saltha'] },
  { name: 'Gopalganj', division: 'Dhaka', cities: ['Gopalganj Sadar', 'Kashiani', 'Kotalipara', 'Muksudpur', 'Tungipara'] },
  { name: 'Madaripur', division: 'Dhaka', cities: ['Madaripur Sadar', 'Kalkini', 'Rajoir', 'Shibchar'] },
  { name: 'Rajbari', division: 'Dhaka', cities: ['Rajbari Sadar', 'Baliakandi', 'Goalandaghat', 'Pangsha', 'Kalukhali'] },
  { name: 'Shariatpur', division: 'Dhaka', cities: ['Shariatpur Sadar', 'Bhedarganj', 'Damudya', 'Gosairhat', 'Naria', 'Zajira'] },

  // Chittagong Division
  { name: 'Chittagong', division: 'Chittagong', cities: ['Chittagong City', 'Anwara', 'Banshkhali', 'Boalkhali', 'Chandanaish', 'Fatikchhari', 'Hathazari', 'Lohagara', 'Mirsharai', 'Patiya', 'Rangunia', 'Raozan', 'Sandwip', 'Satkania', 'Sitakunda'] },
  { name: "Cox's Bazar", division: 'Chittagong', cities: ["Cox's Bazar Sadar", 'Chakaria', 'Kutubdia', 'Maheshkhali', 'Pekua', 'Ramu', 'Teknaf', 'Ukhia'] },
  { name: 'Comilla', division: 'Chittagong', cities: ['Comilla Sadar', 'Barura', 'Brahmanpara', 'Burichang', 'Chandina', 'Chauddagram', 'Daudkandi', 'Debidwar', 'Homna', 'Laksam', 'Meghna', 'Monohorgonj', 'Muradnagar', 'Nangalkot', 'Titas'] },
  { name: 'Feni', division: 'Chittagong', cities: ['Feni Sadar', 'Chhagalnaiya', 'Daganbhuiyan', 'Parshuram', 'Sonagazi', 'Fulgazi'] },
  { name: 'Brahmanbaria', division: 'Chittagong', cities: ['Brahmanbaria Sadar', 'Akhaura', 'Ashuganj', 'Bancharampur', 'Bijoynagar', 'Kasba', 'Nabinagar', 'Nasirnagar', 'Sarail'] },
  { name: 'Rangamati', division: 'Chittagong', cities: ['Rangamati Sadar', 'Bagaichhari', 'Barkal', 'Belaichhari', 'Juraichhari', 'Kaptai', 'Kawkhali', 'Langadu', 'Naniarchar', 'Rajasthali'] },
  { name: 'Khagrachhari', division: 'Chittagong', cities: ['Khagrachhari Sadar', 'Dighinala', 'Lakshmichhari', 'Mahalchhari', 'Manikchhari', 'Matiranga', 'Panchhari', 'Ramgarh'] },
  { name: 'Bandarban', division: 'Chittagong', cities: ['Bandarban Sadar', 'Alikadam', 'Lama', 'Naikhongchhari', 'Rowangchhari', 'Ruma', 'Thanchi'] },
  { name: 'Noakhali', division: 'Chittagong', cities: ['Noakhali Sadar', 'Begumganj', 'Chatkhil', 'Companiganj', 'Hatiya', 'Kabirhat', 'Senbagh', 'Sonaimuri', 'Subarnachar'] },
  { name: 'Lakshmipur', division: 'Chittagong', cities: ['Lakshmipur Sadar', 'Kamalnagar', 'Raipur', 'Ramganj', 'Ramgati'] },
  { name: 'Chandpur', division: 'Chittagong', cities: ['Chandpur Sadar', 'Faridganj', 'Haimchar', 'Haziganj', 'Kachua', 'Matlab Dakshin', 'Matlab Uttar', 'Shahrasti'] },

  // Rajshahi Division
  { name: 'Rajshahi', division: 'Rajshahi', cities: ['Rajshahi City', 'Bagha', 'Bagmara', 'Charghat', 'Durgapur', 'Godagari', 'Mohanpur', 'Paba', 'Puthia', 'Tanore'] },
  { name: 'Bogra', division: 'Rajshahi', cities: ['Bogra Sadar', 'Adamdighi', 'Dhunat', 'Dhupchanchia', 'Gabtali', 'Kahaloo', 'Nandigram', 'Sariakandi', 'Shajahanpur', 'Sherpur', 'Shibganj', 'Sonatala'] },
  { name: 'Pabna', division: 'Rajshahi', cities: ['Pabna Sadar', 'Atgharia', 'Bera', 'Bhangura', 'Chatmohar', 'Faridpur', 'Ishwardi', 'Santhia', 'Sujanagar'] },
  { name: 'Natore', division: 'Rajshahi', cities: ['Natore Sadar', 'Bagatipara', 'Baraigram', 'Gurudaspur', 'Lalpur', 'Singra', 'Naldanga'] },
  { name: 'Sirajganj', division: 'Rajshahi', cities: ['Sirajganj Sadar', 'Belkuchi', 'Chauhali', 'Kamarkhanda', 'Kazipur', 'Raiganj', 'Shahjadpur', 'Tarash', 'Ullahpara'] },
  { name: 'Naogaon', division: 'Rajshahi', cities: ['Naogaon Sadar', 'Atrai', 'Badalgachhi', 'Dhamoirhat', 'Manda', 'Mohadevpur', 'Niamatpur', 'Patnitala', 'Porsha', 'Raninagar', 'Sapahar'] },
  { name: 'Chapainawabganj', division: 'Rajshahi', cities: ['Chapainawabganj Sadar', 'Bholahat', 'Gomastapur', 'Nachole', 'Shibganj'] },
  { name: 'Nawabganj', division: 'Rajshahi', cities: ['Nawabganj Sadar', 'Bholahat', 'Gomastapur', 'Nachole', 'Shibganj'] },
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
  { name: 'Barishal', division: 'Barishal', cities: ['Barishal City', 'Agailjhara', 'Babuganj', 'Bakerganj', 'Banaripara', 'Gaurnadi', 'Hizla', 'Mehendiganj', 'Muladi', 'Wazirpur'] },
  { name: 'Patuakhali', division: 'Barishal', cities: ['Patuakhali Sadar', 'Bauphal', 'Dashmina', 'Dumki', 'Galachipa', 'Kalapara', 'Mirzaganj', 'Rangabali'] },
  { name: 'Bhola', division: 'Barishal', cities: ['Bhola Sadar', 'Borhanuddin', 'Charfasson', 'Daulatkhan', 'Lalmohan', 'Manpura', 'Tazumuddin'] },
  { name: 'Pirojpur', division: 'Barishal', cities: ['Pirojpur Sadar', 'Bhandaria', 'Kawkhali', 'Mathbaria', 'Nazirpur', 'Nesarabad', 'Zianagar'] },
  { name: 'Barguna', division: 'Barishal', cities: ['Barguna Sadar', 'Amtali', 'Bamna', 'Betagi', 'Patharghata', 'Taltali'] },
  { name: 'Jhalokati', division: 'Barishal', cities: ['Jhalokati Sadar', 'Kathalia', 'Nalchity', 'Rajapur'] },

  // Sylhet Division
  { name: 'Sylhet', division: 'Sylhet', cities: ['Sylhet City', 'Balaganj', 'Beanibazar', 'Bishwanath', 'Companiganj', 'Dakshin Surma', 'Fenchuganj', 'Golapganj', 'Gowainghat', 'Jaintiapur', 'Kanaighat', 'Osmani Nagar', 'Zakiganj'] },
  { name: 'Moulvibazar', division: 'Sylhet', cities: ['Moulvibazar Sadar', 'Barlekha', 'Juri', 'Kamalganj', 'Kulaura', 'Rajnagar', 'Sreemangal'] },
  { name: 'Habiganj', division: 'Sylhet', cities: ['Habiganj Sadar', 'Ajmiriganj', 'Bahubal', 'Baniachang', 'Chunarughat', 'Lakhai', 'Madhabpur', 'Nabiganj', 'Sayestaganj'] },
  { name: 'Sunamganj', division: 'Sylhet', cities: ['Sunamganj Sadar', 'Bishwambarpur', 'Chhatak', 'Dakshin Sunamganj', 'Derai', 'Dharampasha', 'Dowarabazar', 'Jagannathpur', 'Jamalganj', 'Shalla', 'Tahirpur'] },

  // Rangpur Division
  { name: 'Rangpur', division: 'Rangpur', cities: ['Rangpur City', 'Badarganj', 'Gangachara', 'Kaunia', 'Mithapukur', 'Pirgachha', 'Pirganj', 'Taraganj'] },
  { name: 'Dinajpur', division: 'Rangpur', cities: ['Dinajpur Sadar', 'Birampur', 'Birganj', 'Biral', 'Bochaganj', 'Chirirbandar', 'Fulbari', 'Ghoraghat', 'Hakimpur', 'Kaharole', 'Khansama', 'Nawabganj', 'Parbatipur'] },
  { name: 'Kurigram', division: 'Rangpur', cities: ['Kurigram Sadar', 'Bhurungamari', 'Char Rajibpur', 'Chilmari', 'Fulbari', 'Nageshwari', 'Phulbari', 'Rajarhat', 'Ulipur'] },
  { name: 'Gaibandha', division: 'Rangpur', cities: ['Gaibandha Sadar', 'Fulchhari', 'Gobindaganj', 'Palashbari', 'Sadullapur', 'Saghatta', 'Sundarganj'] },
  { name: 'Lalmonirhat', division: 'Rangpur', cities: ['Lalmonirhat Sadar', 'Aditmari', 'Hatibandha', 'Kaliganj', 'Patgram'] },
  { name: 'Nilphamari', division: 'Rangpur', cities: ['Nilphamari Sadar', 'Dimla', 'Domar', 'Jaldhaka', 'Kishoreganj', 'Saidpur'] },
  { name: 'Panchagarh', division: 'Rangpur', cities: ['Panchagarh Sadar', 'Atwari', 'Boda', 'Debiganj', 'Tetulia'] },
  { name: 'Thakurgaon', division: 'Rangpur', cities: ['Thakurgaon Sadar', 'Baliadangi', 'Haripur', 'Pirganj', 'Ranisankail'] },

  // Mymensingh Division
  { name: 'Mymensingh', division: 'Mymensingh', cities: ['Mymensingh Sadar', 'Bhaluka', 'Dhobaura', 'Fulbaria', 'Gaffargaon', 'Gauripur', 'Haluaghat', 'Ishwarganj', 'Muktagachha', 'Nandail', 'Phulpur', 'Trishal'] },
  { name: 'Jamalpur', division: 'Mymensingh', cities: ['Jamalpur Sadar', 'Bakshiganj', 'Dewanganj', 'Islampur', 'Madarganj', 'Melandaha', 'Sarishabari'] },
  { name: 'Netrokona', division: 'Mymensingh', cities: ['Netrokona Sadar', 'Atpara', 'Barhatta', 'Durgapur', 'Kalmakanda', 'Kendua', 'Khaliajuri', 'Madan', 'Mohanganj', 'Purbadhala'] },
  { name: 'Sherpur', division: 'Mymensingh', cities: ['Sherpur Sadar', 'Jhenaigati', 'Nakla', 'Nalitabari', 'Sreebardi'] },
];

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

/** Gender options */
export const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
] as const;

export type Gender = (typeof GENDERS)[number]['value'];
