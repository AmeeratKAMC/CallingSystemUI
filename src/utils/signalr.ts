// src/utils/signalr.ts
import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";

export const connection = new HubConnectionBuilder()
//.withUrl("http://localhost:5207:9090/apiHub")
 .withUrl("https://ruh-tcreport.sfh.med.sa:9090/apiHub")
  .configureLogging(LogLevel.Information)
  .withAutomaticReconnect()
  .build();

