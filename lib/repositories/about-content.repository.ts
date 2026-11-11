import mongoose from 'mongoose';
import { AboutContentModel, IAboutContent } from '@/models/AboutContent';
import { connectToDatabase } from '@/lib/db/mongoose';
import { AboutContent } from '@/lib/contracts/about.contract';

export class AboutContentRepository {
  static async findByBusinessId(businessId: string | mongoose.Types.ObjectId): Promise<IAboutContent | null> {
    await connectToDatabase();
    return AboutContentModel.findOne({
      businessId: new mongoose.Types.ObjectId(businessId),
    })
      .lean<IAboutContent>()
      .exec();
  }

  static async upsertByBusinessId(
    businessId: string | mongoose.Types.ObjectId,
    data: AboutContent
  ): Promise<IAboutContent> {
    await connectToDatabase();
    const bId = new mongoose.Types.ObjectId(businessId);
    const setPayload: Record<string, unknown> = {
      businessId: bId,
      hero: data.hero,
    };
    const unsetPayload: Record<string, 1> = {};

    const optionalSections = ['values', 'impactStats', 'team'] as const;

    for (const key of optionalSections) {
      if (data[key] !== undefined) {
        setPayload[key] = data[key];
      } else {
        unsetPayload[key] = 1;
      }
    }

    const updateDoc: Record<string, unknown> = { $set: setPayload };
    if (Object.keys(unsetPayload).length > 0) {
      updateDoc.$unset = unsetPayload;
    }

    const updated = await AboutContentModel.findOneAndUpdate(
      { businessId: bId },
      updateDoc,
      { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
    )
      .lean<IAboutContent>()
      .exec();

    return updated as IAboutContent;
  }

  static async deleteByBusinessId(businessId: string | mongoose.Types.ObjectId): Promise<boolean> {
    await connectToDatabase();
    const result = await AboutContentModel.deleteOne({
      businessId: new mongoose.Types.ObjectId(businessId),
    });
    return (result.deletedCount ?? 0) > 0;
  }
}

