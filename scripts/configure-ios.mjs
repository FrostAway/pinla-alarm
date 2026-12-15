import fs from 'node:fs';
import path from 'node:path';

const appDelegatePath = path.resolve('ios/App/App/AppDelegate.swift');

if (!fs.existsSync(appDelegatePath)) {
  console.log('AppDelegate.swift not found, skipping AVAudioSession patch.');
  process.exit(0);
}

let src = fs.readFileSync(appDelegatePath, 'utf8');

if (!src.includes('import AVFAudio')) {
  src = src.replace('import UIKit', 'import UIKit\nimport AVFAudio');
}

if (!src.includes('AVAudioSession.sharedInstance()')) {
  const injection = [
    'do {',
    '            let session = AVAudioSession.sharedInstance()',
    '            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])',
    '            try session.setActive(true)',
    '        } catch {',
    '            print("AVAudioSession error:", error)',
    '        }',
    '        return true',
  ].join('\n');

  src = src.replace('return true', injection);
}

fs.writeFileSync(appDelegatePath, src, 'utf8');
console.log('Configured AVAudioSession (.playback) in ios/App/App/AppDelegate.swift');
