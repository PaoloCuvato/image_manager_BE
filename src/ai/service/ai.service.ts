
import {
  Injectable,
  BadRequestException,
  BadGatewayException
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

export interface ImageAnalysis {
  isFashion: boolean;
  category: string;
  description: string;
  tags: string[];
  attributes: {
    colors: string[];
    materials: string[];
    patterns: string[];
    style: string[];
  };
}

@Injectable()
export class AiService {

  private readonly ai: GoogleGenAI;
  private readonly model: string;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured.');
    }

    this.ai = new GoogleGenAI({ apiKey });

    this.model = this.configService.get<string>(
      'GEMINI_MODEL'
    ) || 'gemini-3.6-flash';
  }

  async analyzeImage(
    imageBuffer: Buffer,
    mimeType: string
  ): Promise<ImageAnalysis> {

    if (!['image/jpeg', 'image/png'].includes(mimeType)) {
      throw new BadRequestException(
        'Only JPEG and PNG images are supported.'
      );
    }

    try {
      const response = await this.ai.models.generateContent({
        model: this.model,

        contents: [
          {
            inlineData: {
              mimeType,
              data: imageBuffer.toString('base64')
            }
          },
          {
            text: `
              Analyze this image for a fashion and clothing catalog.

              Identify clothing, shoes, bags, accessories
              and other fashion products.

              Return ONLY valid JSON with this structure:

              {
                "isFashion": true,
                "category": "T-Shirt",
                "description": "Short image description",
                "tags": ["White", "Casual", "Oversized"],
                "attributes": {
                  "colors": ["White"],
                  "materials": ["Unknown"],
                  "patterns": ["Solid"],
                  "style": ["Casual"]
                }
              }

              Rules:

              - If the image is not related to fashion,
                set isFashion to false.
              - If it is not fashion, category must be "Unknown"
                and tags must be an empty array.
              - Never invent visual information.
              - Use "Unknown" for attributes that cannot
                be identified reliably.
              - Only include tags supported by the image.
              - Keep the description short and objective.
              - Return JSON only, without Markdown.
            `
          }
        ],

        config: {
          responseMimeType: 'application/json',
          temperature: 0.2
        }
      });

      const result = response.text;

      if (!result) {
        throw new Error('Empty response from Gemini.');
      }

      const analysis = JSON.parse(result) as ImageAnalysis;

      if (
        typeof analysis.isFashion !== 'boolean' ||
        typeof analysis.category !== 'string' ||
        typeof analysis.description !== 'string' ||
        !Array.isArray(analysis.tags) ||
        !analysis.attributes
      ) {
        throw new Error('Invalid analysis response.');
      }

      if (!analysis.isFashion) {
        analysis.category = 'Unknown';
        analysis.tags = [];
      }

      return analysis;

    } catch (error) {
      console.error('Gemini image analysis error:', error);

      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadGatewayException(
        'Unable to analyze image with Gemini.'
      );
    }
  }
}
