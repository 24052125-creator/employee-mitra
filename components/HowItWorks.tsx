import { Database, FileText, Cpu, MessageSquare, ArrowRight } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      icon: <FileText className="h-8 w-8 text-white" />,
      title: 'Knowledge Ingestion',
      description: 'Corporate documents (PDFs, policies) are ingested and chunked.'
    },
    {
      icon: <Database className="h-8 w-8 text-white" />,
      title: 'Vector Storage',
      description: 'Chunks are embedded using an LLM and stored in a Vector Database.'
    },
    {
      icon: <MessageSquare className="h-8 w-8 text-white" />,
      title: 'User Query',
      description: 'Employee asks a question via the chat interface.'
    },
    {
      icon: <Cpu className="h-8 w-8 text-white" />,
      title: 'RAG Processing',
      description: 'Relevant chunks are retrieved and fed to the LLM to generate an answer.'
    }
  ];

  return (
    <div id="how-it-works" className="py-16 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-base text-blue-600 font-semibold tracking-wide uppercase">Architecture</h2>
          <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            How Employee Mitra Works
          </p>
          <p className="mt-4 max-w-2xl text-xl text-gray-900 lg:mx-auto">
            Powered by Retrieval-Augmented Generation (RAG) and Function Calling to deliver accurate, context-aware responses.
          </p>
        </div>

        <div className="mt-16">
          <div className="relative">
             {/* Flowchart Connector Line (Desktop) */}
            <div className="hidden md:block absolute top-12 left-0 w-full h-1 bg-blue-100 -z-10" />
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {steps.map((step, index) => (
                <div key={index} className="group relative bg-gradient-to-br from-blue-50 to-white p-6 rounded-xl border-2 border-blue-100 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                  <div className="flex items-center justify-center p-4 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full mb-4 z-10 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    {step.icon}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2 text-center">{step.title}</h3>
                  <p className="text-gray-600 text-sm text-center leading-relaxed">{step.description}</p>
                  
                  {index < steps.length - 1 && (
                      <div className="md:hidden mt-4 flex justify-center">
                          <ArrowRight className="h-6 w-6 text-blue-400 transform rotate-90" />
                      </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
