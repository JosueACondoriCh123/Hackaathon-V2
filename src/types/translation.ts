export interface TranslateRequest {
  text: string;
  targetLanguage: 'Aymara' | 'Castellano';
}

export interface TranslateResponse {
  translatedText: string;
}
