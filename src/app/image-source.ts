import { Box } from "./box";


export interface ImageSource {
  sceneImageUrl: string;
  objectImageUrl?: string;
  sceneImageBox?: Box;
  objectImageBox?: Box;
}
