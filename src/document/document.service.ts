import { Injectable } from "@nestjs/common";
import axios from "axios";
import { PrismaService } from "../prisma/prisma.service";
import { postmanCollectionToHtml } from "./postman-to-html";
import { ConfluenceService } from "src/common/confluence.service";

@Injectable()
export class DocumentService {
  constructor(
    private prisma: PrismaService,
    private confluence: ConfluenceService
  ) {}

  // 1️⃣ Create a document (Draft)
  async createDocument(data: { title: string; content: string }) {
    return this.prisma.document.create({
      data: {
        title: data.title,
        content: data.content,
      },
    });
  }

  // 2️⃣ Publish to Confluence
  async publishToConfluence(documentId: number) {
    const doc = await this.prisma.document.findUnique({
      where: { id: documentId },
    });

    const response = await axios.post(
      `${process.env.CONFLUENCE_BASE_URL}/wiki/rest/api/content`,
      {
        type: "page",
        title: doc.title,
        space: { key: process.env.CONFLUENCE_SPACE_KEY },
        body: {
          storage: {
            value: doc.content,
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

    return this.prisma.document.update({
      where: { id: documentId },
      data: {
        confluenceId: response.data.id,
        status: "PUBLISHED",
      },
    });
  }

  // 3️⃣ Update existing Confluence page
  async updateConfluence(documentId: number) {
    const doc = await this.prisma.document.findUnique({
      where: { id: documentId },
    });

    const page = await axios.get(
      `${process.env.CONFLUENCE_BASE_URL}/wiki/rest/api/content/${doc.confluenceId}?expand=version`,
      {
        auth: {
          username: process.env.CONFLUENCE_EMAIL,
          password: process.env.CONFLUENCE_API_TOKEN,
        },
      }
    );

    const newVersion = page.data.version.number + 1;

    await axios.put(
      `${process.env.CONFLUENCE_BASE_URL}/wiki/rest/api/content/${doc.confluenceId}`,
      {
        id: doc.confluenceId,
        type: "page",
        title: doc.title,
        version: { number: newVersion },
        body: {
          storage: {
            value: doc.content,
            representation: "storage",
          },
        },
      },
      {
        auth: {
          username: process.env.CONFLUENCE_EMAIL,
          password: process.env.CONFLUENCE_API_TOKEN,
        },
      }
    );

    return { message: "Confluence page updated" };
  }

  async publishFromPostman() {
    // 1️⃣ Fetch Postman collection
    const res = await axios.get(
        `https://api.getpostman.com/collections/${process.env.POSTMAN_COLLECTION_ID}`,
        {
        headers: {
            "X-API-Key": process.env.POSTMAN_API_KEY,
        },
        }
    );

    const collection = res.data.collection;

    // 2️⃣ Convert to HTML
    const html = postmanCollectionToHtml(collection);

    // 3️⃣ Publish to Confluence
    return this.confluence.publish(
        collection.info.name,
        html
    );
  }

}
