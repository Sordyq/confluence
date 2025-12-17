import axios from "axios";
import { Injectable } from "@nestjs/common";

@Injectable()
export class ConfluenceService {
  async publish(title: string, html: string): Promise<string> {
    const res = await axios.post(
      `${process.env.CONFLUENCE_BASE_URL}/wiki/rest/api/content`,
      {
        type: "page",
        title,
        space: { key: process.env.CONFLUENCE_SPACE_KEY },
        body: {
          storage: {
            value: html,
            representation: "storage",
          },
        },
      },
      {
        auth: {
          username: process.env.CONFLUENCE_EMAIL,
          password: process.env.CONFLUENCE_API_TOKEN,
        },
        headers: { "Content-Type": "application/json" },
      }
    );

    return res.data.id;
  }
}
