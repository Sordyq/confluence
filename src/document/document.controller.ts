import { Controller, Post, Body, Param } from "@nestjs/common";
import { DocumentService } from "./document.service";

@Controller("documents")
export class DocumentController {
  constructor(private service: DocumentService) {}

  // POST /documents
  @Post()
  create(@Body() body: { title: string; content: string }) {
    return this.service.createDocument(body);
  }

  // POST /documents/:id/publish
  @Post(":id/publish")
  publish(@Param("id") id: number) {
    return this.service.publishToConfluence(Number(id));
  }

  // POST /documents/:id/update
  @Post(":id/update")
  update(@Param("id") id: number) {
    return this.service.updateConfluence(Number(id));
  }

  @Post("publish-from-postman")
  publishFromPostman() {
    return this.service.publishFromPostman();
  }

}
