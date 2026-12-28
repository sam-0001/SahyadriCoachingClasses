import { readFile } from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { env, ROOT } from './config.js';
import { storeImage } from './images.js';
import { Course, Faculty, Result, getSettings } from './models.js';

/* Transcribed from the institute's poster. The print is very small, so every result is
   seeded UNPUBLISHED and must be checked against the marksheet. */
const results: [string, number, string][] = [
  ['दिपक तायडे', 93.4, 'r00'],
  ['खुशी सोनवणे', 91.8, 'r01'],
  ['करण लामखेडे', 91.0, 'r02'],
  ['अंजली सैतवाल', 89.6, 'r03'],
  ['पार्थ पाटील', 89.4, 'r04'],
  ['जागृती पाटील', 89.4, 'r05'],
  ['विवेक नाईक', 88.6, 'r06'],
  ['तृप्ती तायडे', 88.4, 'r07'],
  ['तुषार लवंगे', 87.4, 'r08'],
  ['राधेय अहिरे', 87.4, 'r09'],
  ['प्राची चौधरी', 87.2, 'r10'],
  ['प्रांजल पाटील', 86.6, 'r11'],
  ['दिग्विजय बोरसे', 86.6, 'r12'],
  ['हर्षल सपकाळ', 86.6, 'r13'],
  ['प्राची पाटील', 86.4, 'r14'],
  ['ध्रुव गुजर', 86.2, 'r15'],
  ['मनिष महाजन', 86.2, 'r16'],
  ['यश चौधरी', 85.8, 'r17'],
  ['रोशन बिनवाडे', 85.2, 'r18'],
  ['उमाकांत माळी', 84.8, 'r19'],
  ['लिना सुरळकर', 84.6, 'r20'],
  ['प्रतिक हिवाळे', 83.8, 'r21'],
  ['आदित्य जिजांग', 83.8, 'r22'],
  ['महेश चव्हाण', 83.6, 'r23'],
  ['मयुर पाटील', 83.4, 'r24'],
  ['तेजस्विनी पाटील', 83.0, 'r25'],
  ['हर्षाली चव्हाण', 83.0, 'r26'],
  ['धनंजय पाटील', 82.2, 'r27'],
  ['क्न राजपुरे', 82.0, 'r28'],
  ['पियुष किरोते', 82.8, 'r29'],
  ['रोशन राजपूत', 82.8, 'r30'],
  ['कल्पेश कुमावत', 82.0, 'r31'],
  ['देविका माळी', 81.8, 'r32'],
  ['वैष्णवी लोखंडे', 81.6, 'r33'],
  ['रोहित पाटील', 81.0, 'r34'],
  ['किर्ती महाजन', 81.4, 'r35'],
  ['यश पाटील', 80.0, 'r36'],
  ['कल्पना इटकर', 86.0, ''],
  ['हर्षल पाटील', 82.8, ''],
  ['दुर्गेश बारी', 82.8, ''],
];
const faculty = [
  ['अमोल मुळे सर', 'M.Sc. Physics, B.Ed'],
  ['दिपक अहिरे सर', 'B.A.B.Ed / TET / TAIT'],
  ['दिनेशसिंह राजपूत सर', 'M.A.B.Ed., D.Ed / TET / TAIT / CTET'],
  ['आकाश जगताप सर', 'M.Sc. Chemistry'],
];

const info: Record<number, [string, string, string]> = {
  5: ['foundation', 'Building comfort with numbers, language and scientific curiosity.', 'Class 5th is where study habits form. Lessons focus on reading with understanding, confident arithmetic and asking why. Regular written practice helps students express what they know.'],
  6: ['foundation', 'Strengthening basics before the subjects grow wider.', 'In Class 6th, ideas such as ratio, integers and early algebra appear. We connect each new idea to what the student already knows, and revisit weak areas before moving on.'],
  7: ['foundation', 'Turning understanding into steady, independent practice.', 'Class 7th prepares students for the demands of high school. Emphasis is on step-wise problem solving, clear written answers and working independently.'],
  8: ['excellence', 'Deeper concepts and disciplined exam habits.', 'Class 8th introduces more abstract Mathematics and Science. Students learn to organise their study, practise regularly and review their mistakes.'],
  9: ['excellence', 'Preparing the ground for the SSC year.', 'Class 9th carries much of the foundation for Class 10th. We close gaps early, build speed and accuracy, and introduce students to longer written papers.'],
  10: ['ssc', 'Focused preparation for the SSC board examination.', 'The SSC year calls for complete coverage, repeated revision and practice under exam conditions. Students work through chapters, take assessments and receive feedback on how to present answers.'],
};

await mongoose.connect(env.mongo);
await getSettings();

if (!(await Course.countDocuments())) {
  await Course.insertMany(Object.entries(info).map(([n, [programme, summary, description]]) => ({
    title: `Class ${n}th`, slug: `class-${n}`, standard: Number(n), programme, summary, description,
    subjects: ['Mathematics', 'Science', 'English', 'Marathi'], mediums: ['Marathi', 'Semi-English'],
    fees: '', batchTimings: '', duration: '',
  })));
}

const photo = async (dir: string, file: string) =>
  file ? storeImage(await readFile(path.join(ROOT, 'seed-assets', dir, `${file}.png`))) : { url: '', publicId: '' };

if (!(await Faculty.countDocuments())) {
  for (const [i, [name, qualification]] of faculty.entries())
    await Faculty.create({ name, qualification, photo: await photo('faculty', `f${i}`), order: i });
}
if (!(await Result.countDocuments())) {
  for (const [name, percentage, file] of results)
    await Result.create({ name, percentage, standard: 10, photo: await photo('results', file), adminNote: 'Imported from poster. Check spelling and percentage against the marksheet.' });
}
console.log('Seed complete.');
await mongoose.disconnect();
