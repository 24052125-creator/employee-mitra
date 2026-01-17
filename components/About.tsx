import { Users, Code, Building, Monitor } from 'lucide-react';

export default function About() {
  const team = [
    { name: 'Aadya Kumari', role: 'Full Stack Developer' },
    { name: 'Asmit Kumar Jena', role: 'ML Engineer' },
    { name: 'Subham Dutta', role: 'ML Engineer' },
    { name: 'Abhishek Dhal', role: 'App Developer' }
  ];

  return (
    <div id="about" className="py-16 bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* About The Product */}
        <div className="mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl text-center mb-8">
                About Employee Mitra
            </h2>
            <div className="prose prose-blue-600 mx-auto text-gray-900 text-lg">
                <p>
                    Employee Mitra is an advanced <strong>Agentic Enterprise Assistant</strong> designed to streamline internal operations. 
                    Unlike traditional chatbots, it leverages <strong>Large Language Models (LLMs)</strong> and a <strong>Vector Database</strong> 
                    to understand context, retrieve specific information from proprietary data, and execute actionable tasks.
                </p>
            </div>
            
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                 <div className="group bg-white p-8 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 text-center border-2 border-blue-100">
                    <div className="flex justify-center mb-4">
                      <div className="p-4 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <Monitor className="h-8 w-8 text-white" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">IT Service Desk</h3>
                    <p className="mt-2 text-gray-600 leading-relaxed">Automate ticket creation and troubleshooting for common IT issues.</p>
                 </div>
                 <div className="group bg-white p-8 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 text-center border-2 border-blue-100">
                    <div className="flex justify-center mb-4">
                      <div className="p-4 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <Code className="h-8 w-8 text-white" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Developer Support</h3>
                    <p className="mt-2 text-gray-600 leading-relaxed">Retrieve documentation and code snippets directly within the chat.</p>
                 </div>
                 <div className="group bg-white p-8 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 text-center border-2 border-blue-100">
                    <div className="flex justify-center mb-4">
                      <div className="p-4 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <Building className="h-8 w-8 text-white" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">HR Operations</h3>
                    <p className="mt-2 text-gray-600 leading-relaxed">Instant answers to leave policies, payroll queries, and benefits.</p>
                 </div>
            </div>
        </div>

        {/* Tech Stack */}
        {/* <div className="mb-16 border-t border-gray-200 pt-16">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Built With Best-in-Class Tech</h3>
            <div className="flex flex-wrap justify-center gap-4">
                {['Next.js 15', 'TailwindCSS', 'MongoDB', 'NextAuth'].map((tech) => (
                    <span key={tech} className="px-4 py-2 bg-gray-100 rounded-full text-gray-700 font-medium text-sm border border-gray-200">
                        {tech}
                    </span>
                ))}
            </div>
        </div> */}

        {/* Team Section */}
        <div className="border-t border-gray-200 pt-16">
          <div className="text-center mb-10">
              <h3 className="text-2xl font-bold text-gray-900">Meet the Team</h3>
              <p className="mt-2 text-gray-500">The minds behind Employee Mitra.</p>
          </div>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
             {team.map((member) => (
                 <div key={member.name} className="text-center">
                     <div className="h-24 w-24 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                         <Users className="h-10 w-10 text-gray-400" />
                     </div>
                     <h4 className="text-lg font-medium text-gray-900">{member.name}</h4>
                     <p className="text-blue-600 text-sm">{member.role}</p>
                 </div>
             ))}
          </div>
        </div>

      </div>
    </div>
  );
}
