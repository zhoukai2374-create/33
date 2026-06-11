import { TextToSpeech } from '@capacitor-community/text-to-speech';

// 发音：安卓走系统 TTS 引擎，Web 端插件自动回退到 speechSynthesis。
export async function speak(word: string): Promise<void> {
  try {
    await TextToSpeech.stop().catch(() => {});
    await TextToSpeech.speak({
      text: word,
      lang: 'en-GB',
      rate: 0.9,
      pitch: 1.0,
      volume: 1.0,
    });
  } catch {
    // 设备无 TTS 引擎时静默失败，不打断学习
  }
}
