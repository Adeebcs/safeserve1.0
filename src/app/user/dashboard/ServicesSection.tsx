'use client';

import Image from 'next/image';

const services = [
  {
    title: 'House Cleaning',
    description: 'Professional cleaning services for your home',
    image: '/images/landing/cleaning-service.jpg'
  },
  {
    title: 'Plumbing',
    description: 'Expert plumbing solutions for all your needs',
    image: '/images/landing/plumbing-service.jpeg'
  },
  {
    title: 'Electrical',
    description: 'Safe and reliable electrical services',
    image: '/images/landing/electrical-service.jpeg'
  },
  {
    title: 'Painting',
    description: 'Transform your space with our painting services',
    image: '/images/landing/painting-service.jpeg'
  },
  {
    title: 'Carpentry',
    description: 'Custom carpentry and woodwork solutions',
    image: '/images/landing/carpentry-service.jpeg'
  },
  {
    title: 'Gardening',
    description: 'Professional gardening and landscaping services',
    image: '/images/landing/gardening-service.jpeg'
  }
];

export default function ServicesSection() {
  return (
    <section className="py-24 bg-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900">Most Booked Services</h2>
          <p className="mt-4 text-xl text-gray-600">Browse services for your home</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="relative h-48">
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{service.title}</h3>
                <p className="text-gray-600 mb-4">{service.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
} 