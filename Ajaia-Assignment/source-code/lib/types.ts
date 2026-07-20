export type UserDTO = { id: string; name: string; email: string };

export type DocumentDTO = {
  id: string;
  title: string;
  content: string;
  owner: UserDTO;
  sharedWith: UserDTO[];
  createdAt: string;
  updatedAt: string;
  access: "owner" | "shared";
};
