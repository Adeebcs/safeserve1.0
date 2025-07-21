export interface Profile {
  _id: string;
  name: string;
  email: string;
  role: string;
  dob: string;
  gender: string;
  languages: string[];
  address: {
    houseFlatName: string;
    locality: string;
    city: string;
    state: string;
    pincode: string;
  };
  phoneNumber: string;
  avatar: string;
}

export interface ProfileFormData extends Partial<Profile> {
  name: string;
  dob: string;
  gender: string;
  languages: string[];
  address: {
    houseFlatName: string;
    locality: string;
    city: string;
    state: string;
    pincode: string;
  };
  phoneNumber: string;
  avatar: string;
} 