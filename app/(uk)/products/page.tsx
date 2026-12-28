'use client';
export const dynamic = 'force-dynamic';

import Image from 'next/image';
import Navigation from '@/components/Navigation';
import FindProfessional from '@/components/listing/FindProfessional';
import { UK_AMAZON_TAG } from '@/lib/externalUrl';

export default function ProductsPage() {
  function getAmazonLink(asin: string): string {
    return `https://www.amazon.co.uk/dp/${asin}?tag=${UK_AMAZON_TAG}`;
  }



  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-[#0a1628] via-[#1e3a8a] to-[#0a1628] py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-radial from-blue-500/20 via-transparent to-transparent"></div>
        
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, rgb(59, 130, 246) 1px, transparent 0)',
            backgroundSize: '48px 48px'
          }}></div>
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black text-white mb-8 leading-[0.9] tracking-tight">
            <div className="text-center">Product</div>
            <div className="text-center">Recommendations</div>
          </h1>
          
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-blue-100/95 max-w-4xl mx-auto leading-relaxed font-semibold text-center">
            Get the most popular pest control products that are <span className="font-bold text-white">ACTUALLY WORKING</span> for London homeowners <span className="font-bold text-white">RIGHT NOW</span>. Direct Amazon links with live pricing and reviews.
          </p>
          <p className="mt-6 text-center">
            <a href="#find-a-professional" className="text-base font-semibold text-white underline">
              Rather call a professional? Find pest control near you
            </a>
          </p>
        </div>
      </div>

      {/* Overlapping Card */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 -mt-20 mb-20">
        <div className="bg-gradient-to-br from-blue-50 to-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] p-10 md:p-14 border-t-4 border-blue-500/30">
          <h2 className="text-4xl font-black text-gray-900 mb-8 flex items-center justify-center gap-4">
            <span className="text-3xl">🎯</span>
            Your Complete Product Arsenal
            <span className="text-3xl">🧪</span>
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-2">Live Product Links</h3>
                <p className="text-gray-600">Click straight through to Amazon - no searching, no guessing. Current prices and Prime delivery.</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-2">Organized by Pest Type</h3>
                <p className="text-gray-600">Find exactly what you need in seconds. Filter by your specific pest problem.</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-2">Regular Updates</h3>
                <p className="text-gray-600">Always current. We check the marketplace regularly to make sure you're seeing the most effective products.</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-2">Checked UK ASINs</h3>
                <p className="text-gray-600">Every ASIN is checked on Amazon UK before publishing, so each link opens the product it names.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pest Category Selector */}
      <div className="max-w-6xl mx-auto px-4 mb-20">
        <h2 className="text-4xl font-black text-gray-900 mb-4 text-center">Jump to Your Pest</h2>
        <p className="text-xl text-gray-600 mb-12 text-center">Click a category to see recommended products</p>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <a href="#mice" className="group bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100 hover:border-blue-500 hover:shadow-2xl transition-all cursor-pointer hover:-translate-y-2 text-center">
            <div className="text-5xl mb-3 group-hover:scale-125 transition-transform">🐭</div>
            <div className="font-bold text-gray-900 group-hover:text-blue-600 text-sm">Mice</div>
          </a>
          
          <a href="#rats" className="group bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100 hover:border-blue-500 hover:shadow-2xl transition-all cursor-pointer hover:-translate-y-2 text-center">
            <div className="text-5xl mb-3 group-hover:scale-125 transition-transform">🐀</div>
            <div className="font-bold text-gray-900 group-hover:text-blue-600 text-sm">Rats</div>
          </a>
          
          <a href="#ants" className="group bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100 hover:border-blue-500 hover:shadow-2xl transition-all cursor-pointer hover:-translate-y-2 text-center">
            <div className="text-5xl mb-3 group-hover:scale-125 transition-transform">🐜</div>
            <div className="font-bold text-gray-900 group-hover:text-blue-600 text-sm">Ants</div>
          </a>
          
          <a href="#cockroaches" className="group bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100 hover:border-blue-500 hover:shadow-2xl transition-all cursor-pointer hover:-translate-y-2 text-center">
            <div className="text-5xl mb-3 group-hover:scale-125 transition-transform">🪳</div>
            <div className="font-bold text-gray-900 group-hover:text-blue-600 text-sm">Cockroaches</div>
          </a>
          
          <a href="#bedbugs" className="group bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100 hover:border-blue-500 hover:shadow-2xl transition-all cursor-pointer hover:-translate-y-2 text-center">
            <div className="text-5xl mb-3 group-hover:scale-125 transition-transform">🛏️</div>
            <div className="font-bold text-gray-900 group-hover:text-blue-600 text-sm">Bed Bugs</div>
          </a>
          
          <a href="#moths" className="group bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100 hover:border-blue-500 hover:shadow-2xl transition-all cursor-pointer hover:-translate-y-2 text-center">
            <div className="text-5xl mb-3 group-hover:scale-125 transition-transform">🦋</div>
            <div className="font-bold text-gray-900 group-hover:text-blue-600 text-sm">Moths</div>
          </a>
          
          <a href="#silverfish" className="group bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100 hover:border-blue-500 hover:shadow-2xl transition-all cursor-pointer hover:-translate-y-2 text-center">
            <div className="text-5xl mb-3 group-hover:scale-125 transition-transform">🪲</div>
            <div className="font-bold text-gray-900 group-hover:text-blue-600 text-sm">Silverfish</div>
          </a>
          
          <a href="#fleas" className="group bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100 hover:border-blue-500 hover:shadow-2xl transition-all cursor-pointer hover:-translate-y-2 text-center">
            <div className="text-5xl mb-3 group-hover:scale-125 transition-transform">🦟</div>
            <div className="font-bold text-gray-900 group-hover:text-blue-600 text-sm">Fleas</div>
          </a>
          
          <a href="#wasps" className="group bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100 hover:border-blue-500 hover:shadow-2xl transition-all cursor-pointer hover:-translate-y-2 text-center">
            <div className="text-5xl mb-3 group-hover:scale-125 transition-transform">🐝</div>
            <div className="font-bold text-gray-900 group-hover:text-blue-600 text-sm">Wasps</div>
          </a>
          
          <a href="#dehumidifiers" className="group bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100 hover:border-blue-500 hover:shadow-2xl transition-all cursor-pointer hover:-translate-y-2 text-center">
            <div className="text-5xl mb-3 group-hover:scale-125 transition-transform">💨</div>
            <div className="font-bold text-gray-900 group-hover:text-blue-600 text-sm">Dehumidifiers</div>
          </a>
          
          <a href="#booklice" className="group bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100 hover:border-blue-500 hover:shadow-2xl transition-all cursor-pointer hover:-translate-y-2 text-center">
            <div className="text-5xl mb-3 group-hover:scale-125 transition-transform">📚</div>
            <div className="font-bold text-gray-900 group-hover:text-blue-600 text-sm">Booklice</div>
          </a>
        </div>
      </div>

      {/* Main Products Container */}
      <div className="max-w-7xl mx-auto px-4 space-y-20 mb-20">
        
        {/* MICE SECTION */}
        <section id="mice" className="scroll-mt-20">
          <div className="text-center mb-12">
            <div className="text-6xl mb-4">🐭</div>
            <h2 className="text-5xl font-black text-gray-900 mb-4">Mice Control Products</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              London's Victorian housing stock creates perfect mice entry points through aging brickwork and gaps around pipes. These products tackle both the infestation and the prevention with professional-grade traps, humane options, and proofing materials.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
                { name: 'ROSHIELD 6-Pack Mouse Trap', asin: 'B01NB0QNPI', note: 'Professional', desc: 'Professional quality snap traps. trusted by pest controllers.' },
              { name: 'Trisiki 2-Pack Mouse Trap', asin: 'B0DQTB7P2P', note: 'Reusable', desc: '2-pack of reusable snap traps. The maker describes a detachable bait cup.' },
                { name: 'ASPECTEK 6-Pack Mouse Trap', asin: 'B00HDVUTZA', desc: 'Reusable snap traps with professional design. Reliable and durable.' },
              { name: 'ROSHIELD Humane Mouse Trap 2-Pack', asin: 'B0CP847PTB', note: 'Humane', desc: 'Two live-catch traps. The maker says they catch mice alive, indoors or out.' },
              { name: 'SWISSINNO Catch Alive Mouse Cage', asin: 'B00C9UZQNK', note: 'Wood', desc: 'One wooden live-catch cage. The title says wood and metal.' },
              { name: 'Scurry Peppermint Oil Rodent Repellent Sachets 8-Pack', asin: 'B0G5B8QQZC', note: 'Natural', desc: 'Eight peppermint oil sachets. The listing says they are for indoor use in homes, garages, lofts and sheds.' },
              { name: 'ASelected 16 Meter Steel Wire Wool 4Pcs 0000 Steel Wool Mice, Grade 0000 Wire Hardware Cloth for Cleaning, Buffing, Polishing Glass, Windows, Tiles, Metal, 4x100g, (4m/Roll) x 4, Grey', asin: 'B0B8SHRBWK' },
              { name: 'The Big Cheese Barrier Foam', asin: 'B0DG629WMQ', note: 'Expanding foam', desc: 'Stops mouse access through holes and gaps.' },
              { name: 'Wire Mesh Roll for Proofing', asin: 'B0BF531JPD', note: 'Air brick protection', desc: 'Protects air bricks and vents from mouse entry.' },
            ].map((product, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg border-2 border-gray-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 p-6">
                <h3 className="font-bold text-lg text-gray-900 mb-2">{product.name}</h3>
                <div className="flex items-center mb-3">
                  {product.note && <span className="text-gray-600 text-sm">({product.note})</span>}
                </div>
                <p className="text-gray-700 text-sm mb-4">{product.desc}</p>
                <a href={getAmazonLink(product.asin)} target="_blank" rel="sponsored nofollow noopener noreferrer" className="block w-full text-center bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-3 rounded-lg font-bold hover:from-amber-600 hover:to-amber-700 transition-all">
                  View on Amazon
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* RATS SECTION */}
        <section id="rats" className="scroll-mt-20">
          <div className="text-center mb-12">
            <div className="text-6xl mb-4">🐀</div>
            <h2 className="text-5xl font-black text-gray-900 mb-4">Rats Control Products</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Rats are larger and more aggressive than mice, requiring heavy-duty traps and bait stations. These professional-grade products are designed specifically for UK rat control.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: 'ROSHIELD 4-Pack Rat Trap', asin: 'B071DJVBT4', note: 'Heavy duty', desc: 'Professional quality rat traps. Heavy duty design for large rats.' },
              { name: 'Mastertrap Rat Bait Station Box', asin: 'B07W9FMLWF', note: 'Boxed snap trap', desc: 'Snap trap inside a box with a black lid. The maker describes a double-lock lid.' },
              { name: 'BATUUTAH XXL Rat Traps, 2 Pack', asin: 'B0BWQ61ZL2', note: 'Extra large', desc: 'Two extra-large snap traps. Target species listed as mouse and rat.' },
                { name: 'Roshield Compact Bait Station (4 Pack, Empty)', asin: 'B0FWKMP7MT', desc: 'Empty lockable stations. The title says four; one bullet says two. Bait is not included.' },
              { name: 'Ultrasonic Pest Repeller', asin: 'B0BW9C4D3J', note: 'Electronic', desc: 'Ultrasonic repeller for rats and rodents.' }
            ].map((product, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg border-2 border-gray-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 p-6">
                <h3 className="font-bold text-lg text-gray-900 mb-2">{product.name}</h3>
                <div className="flex items-center mb-3">
                  {product.note && <span className="text-gray-600 text-sm">({product.note})</span>}
                </div>
                <p className="text-gray-700 text-sm mb-4">{product.desc}</p>
                <a href={getAmazonLink(product.asin)} target="_blank" rel="sponsored nofollow noopener noreferrer" className="block w-full text-center bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-3 rounded-lg font-bold hover:from-amber-600 hover:to-amber-700 transition-all">
                  View on Amazon
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* ANTS SECTION */}
        <section id="ants" className="scroll-mt-20">
          <div className="text-center mb-12">
            <div className="text-6xl mb-4">🐜</div>
            <h2 className="text-5xl font-black text-gray-900 mb-4">Ants Control Products</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Ant colonies need targeted treatment to eliminate the queen. These products use gel baits and powders that worker ants carry back to the nest.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: 'Nippon Bait Station', asin: 'B001CJ11ZQ', note: 'Bait station', desc: 'Ant bait station. Eliminates entire colonies.' },
                { name: 'Rentokil Ant Killer Gel (Twin Pack)', asin: 'B003YFSMHG', desc: 'Two gel stations. The maker says they contain honey and an insecticide, and names no active.' },
              { name: 'Nippon Ant Killer Powder 500g', asin: 'B000TAW39M' }
            ].map((product, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg border-2 border-gray-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 p-6">
                <h3 className="font-bold text-lg text-gray-900 mb-2">{product.name}</h3>
                <div className="flex items-center mb-3">
                  {product.note && <span className="text-gray-600 text-sm">({product.note})</span>}
                </div>
                <p className="text-gray-700 text-sm mb-4">{product.desc}</p>
                <a href={getAmazonLink(product.asin)} target="_blank" rel="sponsored nofollow noopener noreferrer" className="block w-full text-center bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-3 rounded-lg font-bold hover:from-amber-600 hover:to-amber-700 transition-all">
                  View on Amazon
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* COCKROACHES SECTION */}
        <section id="cockroaches" className="scroll-mt-20">
          <div className="text-center mb-12">
            <div className="text-6xl mb-4">🪳</div>
            <h2 className="text-5xl font-black text-gray-900 mb-4">Cockroaches Control Products</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Cockroaches are resilient pests requiring professional-grade treatments. These products use gel baits with domino effect formulas to eliminate entire colonies.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: 'Super Ninja Cockroach Traps, 12 Pack', asin: 'B0BQ3DGXQP', note: 'Glue traps', desc: 'Twelve paper traps with food-bait glue. Target species listed as cockroach.' },
              { name: 'Pest Expert Cockroach Killer Kit (Standard)', asin: 'B07SXS6VT2', note: 'One room', desc: 'A 1 litre spray, a powder and six traps. The description says it covers one room.' }
            ].map((product, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg border-2 border-gray-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 p-6">
                <h3 className="font-bold text-lg text-gray-900 mb-2">{product.name}</h3>
                <div className="flex items-center mb-3">
                  {product.note && <span className="text-gray-600 text-sm">({product.note})</span>}
                </div>
                <p className="text-gray-700 text-sm mb-4">{product.desc}</p>
                <a href={getAmazonLink(product.asin)} target="_blank" rel="sponsored nofollow noopener noreferrer" className="block w-full text-center bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-3 rounded-lg font-bold hover:from-amber-600 hover:to-amber-700 transition-all">
                  View on Amazon
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* BED BUGS SECTION */}
        <section id="bedbugs" className="scroll-mt-20">
          <div className="text-center mb-12">
            <div className="text-6xl mb-4">🛏️</div>
            <h2 className="text-5xl font-black text-gray-900 mb-4">Bed Bugs Control Products</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Bed bugs require a multi-pronged approach: containment, treatment, and prevention. These products work together for effective control.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: 'Pest Expert Formula C+ Spray 2 x 1L', asin: 'B076KQQT8F', note: 'Professional', desc: 'Professional strength spray. 12-week protection.' },
              { name: 'Pest Expert Formula P Powder 300g', asin: 'B010E2H2N6', note: 'Permethrin', desc: 'Permethrin powder. Puffer pack application.' },
                { name: 'Utopia Bedding Mattress Encasement, Single 90 x 190 cm', asin: 'B07ZHF4FVK', desc: 'Waterproof mattress encasement. Traps bed bugs inside.' }
            ].map((product, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg border-2 border-gray-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 p-6">
                <h3 className="font-bold text-lg text-gray-900 mb-2">{product.name}</h3>
                <div className="flex items-center mb-3">
                  {product.note && <span className="text-gray-600 text-sm">({product.note})</span>}
                </div>
                <p className="text-gray-700 text-sm mb-4">{product.desc}</p>
                <a href={getAmazonLink(product.asin)} target="_blank" rel="sponsored nofollow noopener noreferrer" className="block w-full text-center bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-3 rounded-lg font-bold hover:from-amber-600 hover:to-amber-700 transition-all">
                  View on Amazon
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* MOTHS SECTION */}
        <section id="moths" className="scroll-mt-20">
          <div className="text-center mb-12">
            <div className="text-6xl mb-4">🦋</div>
            <h2 className="text-5xl font-black text-gray-900 mb-4">Moths Control Products</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Clothes moths damage textiles and furs. These products protect wardrobes and storage areas with traps, sprays, and preventative measures.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: 'London Moth Killer Traps 10-Pack', asin: 'B07MZYF6VD', note: 'Refillable', desc: 'Refillable pheromone trap. Chemical-free monitoring.' },
              { name: 'Zero In Moth Balls 10-Pack', asin: 'B01FSDM5C4', note: '3-month', desc: 'Traditional moth balls. 3-month protection.' },
              { name: 'Zero In Carpet Beetle & Moth Spray 300ml', asin: 'B06Y19DMBG', note: 'Odour-free', desc: 'Spray formula. 3-month protection, odour-free.' }
            ].map((product, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg border-2 border-gray-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 p-6">
                <h3 className="font-bold text-lg text-gray-900 mb-2">{product.name}</h3>
                <div className="flex items-center mb-3">
                  {product.note && <span className="text-gray-600 text-sm">({product.note})</span>}
                </div>
                <p className="text-gray-700 text-sm mb-4">{product.desc}</p>
                <a href={getAmazonLink(product.asin)} target="_blank" rel="sponsored nofollow noopener noreferrer" className="block w-full text-center bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-3 rounded-lg font-bold hover:from-amber-600 hover:to-amber-700 transition-all">
                  View on Amazon
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* SILVERFISH SECTION */}
        <section id="silverfish" className="scroll-mt-20">
          <div className="text-center mb-12">
            <div className="text-6xl mb-4">🪲</div>
            <h2 className="text-5xl font-black text-gray-900 mb-4">Silverfish Control Products</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Silverfish thrive in damp conditions and damage paper and textiles. Combine moisture control with targeted treatments for best results.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: 'Zero In Silverfish Spray 500ml', asin: 'B0DGTL42L7', note: '5m nozzle', desc: 'Long-range spray nozzle. Professional strength formula.' },
              { name: 'Entopest Diatomaceous Earth 1kg', asin: 'B078PQ8LDC', note: 'Natural', desc: 'Natural diatomaceous earth. Multi-pest use.' },
              { name: 'Super Ninja Silverfish Trap (10-Pack)', asin: 'B0BJKYJ9Z1', note: 'Glue', desc: 'Ten cardboard glue traps. The maker says the glue has a food attractant. No insecticide is named.' },
            ].map((product, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg border-2 border-gray-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 p-6">
                <h3 className="font-bold text-lg text-gray-900 mb-2">{product.name}</h3>
                <div className="flex items-center mb-3">
                  {product.note && <span className="text-gray-600 text-sm">({product.note})</span>}
                </div>
                <p className="text-gray-700 text-sm mb-4">{product.desc}</p>
                <a href={getAmazonLink(product.asin)} target="_blank" rel="sponsored nofollow noopener noreferrer" className="block w-full text-center bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-3 rounded-lg font-bold hover:from-amber-600 hover:to-amber-700 transition-all">
                  View on Amazon
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* FLEAS SECTION */}
        <section id="fleas" className="scroll-mt-20">
          <div className="text-center mb-12">
            <div className="text-6xl mb-4">🦟</div>
            <h2 className="text-5xl font-black text-gray-900 mb-4">Fleas Control Products</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Fleas multiply rapidly and hide in carpets and pet bedding. These products treat both the environment and prevent re-infestation.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: 'Indorex Household Spray 500ml', asin: 'B00GKHI2PW', note: '12-month', desc: 'Household spray. 12-month protection.' },
              { name: 'Ready Steady Defend Household Flea Powder 300g', asin: 'B0CKWKR6XQ', note: 'Powder', desc: 'Permethrin 0.5% w/w powder for carpets and upholstery. Leave it at least 2 hours, then vacuum.' },
              { name: 'Beaphar Household Flea Powder 300g', asin: 'B0GYFJYRJ3', note: 'Permethrin', desc: '300g permethrin powder. The listing says 10g per square metre, up to 30 m².' }
            ].map((product, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg border-2 border-gray-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 p-6">
                <h3 className="font-bold text-lg text-gray-900 mb-2">{product.name}</h3>
                <div className="flex items-center mb-3">
                  {product.note && <span className="text-gray-600 text-sm">({product.note})</span>}
                </div>
                <p className="text-gray-700 text-sm mb-4">{product.desc}</p>
                <a href={getAmazonLink(product.asin)} target="_blank" rel="sponsored nofollow noopener noreferrer" className="block w-full text-center bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-3 rounded-lg font-bold hover:from-amber-600 hover:to-amber-700 transition-all">
                  View on Amazon
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* WASPS SECTION */}
        <section id="wasps" className="scroll-mt-20">
          <div className="text-center mb-12">
            <div className="text-6xl mb-4">🐝</div>
            <h2 className="text-5xl font-black text-gray-900 mb-4">Wasps Control Products</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Wasps are aggressive and dangerous. These products provide safe, effective nest elimination and prevention for outdoor areas.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: 'Rentokil Wasp Foam 300ml', asin: 'B000TAY2EQ', note: '4m jet', desc: '4-meter jet spray. Professional strength formula.' },
              { name: 'Pest-X Pro Vortex Wasp Trap, 2 Pack', asin: 'B0H8XRYM9R', note: 'Reusable', desc: '2-pack hanging trap with four attractant sachets. The maker says no poisons.' },
              { name: 'Nippon Wasp Nest Destroyer Foam 300ml', asin: 'B0086F8IVY', note: '3 metres', desc: 'Foam with permethrin and tetramethrin. The maker says it reaches up to 3 metres.' }
            ].map((product, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg border-2 border-gray-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 p-6">
                <h3 className="font-bold text-lg text-gray-900 mb-2">{product.name}</h3>
                <div className="flex items-center mb-3">
                  {product.note && <span className="text-gray-600 text-sm">({product.note})</span>}
                </div>
                <p className="text-gray-700 text-sm mb-4">{product.desc}</p>
                <a href={getAmazonLink(product.asin)} target="_blank" rel="sponsored nofollow noopener noreferrer" className="block w-full text-center bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-3 rounded-lg font-bold hover:from-amber-600 hover:to-amber-700 transition-all">
                  View on Amazon
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* DEHUMIDIFIERS SECTION */}
        <section id="dehumidifiers" className="scroll-mt-20">
          <div className="text-center mb-12">
            <div className="text-6xl mb-4">💨</div>
            <h2 className="text-5xl font-black text-gray-900 mb-4">Dehumidifiers</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              <strong>Why dehumidifiers matter:</strong> Many London pests thrive in damp conditions. Booklice, mould mites, and silverfish all require humidity above 50% to survive. Reducing moisture is often more effective than pesticides for these pests.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
                { name: 'Pro Breeze 500ml Dehumidifier', asin: 'B00NFRTVY6', desc: 'Compact mini dehumidifier. UK brand leader.' },
              { name: 'Pro Breeze 1000ml Dehumidifier with Timer', asin: 'B09BP15S29', note: 'Quiet', desc: 'Medium capacity with timer. Whisper quiet.' },
              { name: 'Pro Breeze 1500ml Dehumidifier', asin: 'B015MZQ7DG', note: 'Large', desc: 'High capacity for larger rooms.' },
                { name: 'ANSIO Disposable 10-Pack', asin: 'B015AOGP1S', desc: 'No-power solution. Perfect for storage.' },
              { name: 'Pro Breeze 12L/Day', asin: 'B073XNK45P', note: 'Which? Best Buy', desc: 'Professional-grade. Which? Best Buy winner.' }
            ].map((product, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg border-2 border-gray-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 p-6">
                <h3 className="font-bold text-lg text-gray-900 mb-2">{product.name}</h3>
                <div className="flex items-center mb-3">
                  {product.note && <span className="text-gray-600 text-sm">({product.note})</span>}
                </div>
                <p className="text-gray-700 text-sm mb-4">{product.desc}</p>
                <a href={getAmazonLink(product.asin)} target="_blank" rel="sponsored nofollow noopener noreferrer" className="block w-full text-center bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-3 rounded-lg font-bold hover:from-amber-600 hover:to-amber-700 transition-all">
                  View on Amazon
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* BOOKLICE SECTION */}
        <section id="booklice" className="scroll-mt-20">
          <div className="text-center mb-12">
            <div className="text-6xl mb-4">📚</div>
            <h2 className="text-5xl font-black text-gray-900 mb-4">Booklice & Mould Mites (Moisture Absorbers)</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Booklice and mould mites thrive in damp conditions. These moisture absorbers reduce humidity levels, making environments inhospitable for these pests without using chemicals.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: 'UniBond AERO 360°', asin: 'B08JMFHLRB', note: 'Refillable', desc: '360-degree moisture absorption. Trusted brand.' },
              { name: 'ANSIO Moisture Absorbers 10-Pack', asin: 'B015AOGP1S', note: 'Crystals', desc: 'Effective moisture absorber crystals.' },
              { name: 'Pro Breeze 500ml Mini', asin: 'B00NFRTVY6', note: 'Refills', desc: 'Compact mini dehumidifier for small spaces.' }
            ].map((product, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg border-2 border-gray-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 p-6">
                <h3 className="font-bold text-lg text-gray-900 mb-2">{product.name}</h3>
                <div className="flex items-center mb-3">
                  {product.note && <span className="text-gray-600 text-sm">({product.note})</span>}
                </div>
                <p className="text-gray-700 text-sm mb-4">{product.desc}</p>
                <a href={getAmazonLink(product.asin)} target="_blank" rel="sponsored nofollow noopener noreferrer" className="block w-full text-center bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-3 rounded-lg font-bold hover:from-amber-600 hover:to-amber-700 transition-all">
                  View on Amazon
                </a>
              </div>
            ))}
          </div>
        </section>

      </div>

      <div className="max-w-5xl mx-auto px-4 pb-20">
        <FindProfessional />
      </div>

    </div>
  );
}
