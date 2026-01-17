import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const formData = await req.formData();
        const file = formData.get('pdf') as File | null;

        if (!file) {
            return NextResponse.json({ error: 'No PDF file provided' }, { status: 400 });
        }

        // Check file type
        if (!file.type.includes('pdf')) {
            return NextResponse.json({ error: 'File must be a PDF' }, { status: 400 });
        }

        // Check file size (5MB limit)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            return NextResponse.json({ error: 'File size must be less than 5MB' }, { status: 400 });
        }

        // Convert file to buffer
        const arrayBuffer = await file.arrayBuffer();
        const data = new Uint8Array(arrayBuffer);

        // Dynamic import to avoid Turbopack ESM issues with pdf-parse
        const pdfModule = await import('pdf-parse') as any;
        const PDFParseClass = pdfModule.PDFParse || pdfModule.default?.PDFParse || pdfModule.default;

        if (!PDFParseClass || typeof PDFParseClass !== 'function') {
            throw new Error('PDF parsing library not correctly loaded');
        }

        // Fix for Turbopack/Next.js: Explicitly set the worker path
        // The worker is located in node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs
        const path = await import('path');
        const url = await import('url');
        const workerPath = path.join(process.cwd(), 'node_modules', 'pdfjs-dist', 'legacy', 'build', 'pdf.worker.mjs');
        const workerURL = url.pathToFileURL(workerPath).href;

        if (typeof PDFParseClass.setWorker === 'function') {
            PDFParseClass.setWorker(workerURL);
        }

        // Extract text from PDF
        const parser = new PDFParseClass({ data });
        const pdfData = await parser.getText();

        return NextResponse.json({
            success: true,
            fileName: file.name,
            text: pdfData.text,
            numPages: pdfData.total,
        });
    } catch (error: any) {
        console.error('Error processing PDF:', error);
        return NextResponse.json({ error: `Failed to process PDF: ${error.message || 'Unknown error'}` }, { status: 500 });
    }
}
