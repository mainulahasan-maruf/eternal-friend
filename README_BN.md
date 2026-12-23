# ETERNAL FRIEND Mobile Voice Prototype 0.2

এটি Android Chrome-এ চালানোর জন্য মোবাইল-ফ্রেন্ডলি ওয়েব অ্যাপ/PWA।

## নতুন কী আছে
- মাইক্রোফোনে চাপ দিয়ে কথা বললে কথাকে লেখায় রূপান্তর করে
- কথার ভাষা বাংলা বা English নির্বাচন করা যায়
- উত্তর এলে স্বয়ংক্রিয়ভাবে কণ্ঠে পড়ে শোনায়
- কণ্ঠ চালু/বন্ধ এবং কথা থামানোর বোতাম
- ব্রাউজারে স্মৃতি রাখা, দেখা এবং JSON ব্যাকআপ

## সীমাবদ্ধতা
এটি এখনো Demo Mode, পূর্ণ AI নয়। উত্তরগুলো সীমিত ও নির্দিষ্ট নিয়মে তৈরি হয়। Speech Recognition সব ব্রাউজারে কাজ নাও করতে পারে এবং অনেক ক্ষেত্রে ইন্টারনেট লাগে। বাংলা কণ্ঠের প্রাপ্যতা ফোনের Text-to-Speech engine-এর ওপর নির্ভর করে। প্রথম সংস্করণে সবসময় মাইক্রোফোন চালু থাকে না; নিজে বোতাম চাপতে হয়।

স্মৃতি এই ফোনের এই ব্রাউজারেই থাকে। ব্রাউজারের data মুছে গেলে স্মৃতি হারাতে পারে, তাই Backup নাও।

## Android-এ ইনস্টল
1. GitHub-এ একটি নতুন repository তৈরি করো।
2. এই ফোল্ডারের `index.html`, `app.js`, `manifest.webmanifest`, `sw.js`, `icon.svg` upload করো।
3. Settings → Pages → Deploy from a branch → `main` / root নির্বাচন করো।
4. তৈরি হওয়া HTTPS URL Android Chrome-এ খোলো।
5. Chrome menu → Add to Home screen / Install app চাপো।

এটি APK নয়; PWA হিসেবে ইনস্টল হবে।