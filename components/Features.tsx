import { Zap, ShieldCheck } from 'lucide-react';

export default function Features() {
  const features = [
    // {
    //   name: 'Chat with PDF Capability',
    //   description: 'Upload annual reports, HR policies, or technical docs and chat with them instantly using advanced RAG.',
    //   icon: FileText,
    // },
    {
      name: 'Action Execution',
      description: 'The assistant doesn\'t just talk; it acts. It can output structured JSON to trigger workflows and API calls.',
      icon: Zap,
    },
    // {
    //   name: 'Meeting Scheduling',
    //   description: 'Seamlessly schedule meetings with colleagues. The assistant checks availability and sends invites.',
    //   icon: Calendar,
    // },
    {
      name: 'Policy Q&A',
      description: 'Get instant answers to complex company policies without searching through hundreds of pages.',
      icon: ShieldCheck,
    },
  ];

  return (
    <div id="features" className="py-16 bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:text-center">
          <h2 className="text-base text-blue-500 font-semibold tracking-wide uppercase">Capabilities</h2>
          <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            More Than Just a Chatbot
          </p>
          <p className="mt-4 max-w-2xl text-xl text-gray-900 lg:mx-auto">
            Employee Mitra is an Agentic Assistant designed to handle complex enterprise tasks.
          </p>
        </div>

        <div className="mt-12">
          <div className="grid md:grid-cols-2 gap-8">
            {features.map((feature) => (
              <div key={feature.name} className="relative">
                <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-blue-600 text-white">
                  <feature.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="ml-16 text-lg leading-6 font-medium text-gray-900">{feature.name}</p>
                <p className="mt-2 ml-16 text-base text-gray-900">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
