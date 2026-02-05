import { Router, Request, Response } from 'express';
import { googleAdsService } from '../../tools/google-ads/services/google-ads.service';
import { googleAdsCsvParser } from '../../tools/google-ads/services/csv-parser.service';

const router = Router();

router.get('/campaigns', async (req: Request, res: Response) => {
    try {
        const { customerId } = req.query;
        if (!customerId) {
            res.status(400).json({ success: false, error: 'Customer ID is required' });
            return;
        }
        const campaigns = googleAdsService.getCampaignsByCustomer(customerId as string);
        res.json({ success: true, data: campaigns });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/campaigns/:id', async (req: Request, res: Response) => {
    try {
        const campaign = googleAdsService.getCampaignById(req.params.id);
        if (campaign) {
            res.json({ success: true, data: campaign });
        } else {
            res.status(404).json({ success: false, error: 'Campaign not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/campaigns/:id/summary', async (req: Request, res: Response) => {
    try {
        const { customerId } = req.query;
        if (!customerId) {
            res.status(400).json({ success: false, error: 'Customer ID is required' });
            return;
        }
        const summary = googleAdsService.getCampaignPerformanceSummary(customerId as string);
        res.json({ success: true, data: summary });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/campaigns/import', async (req: Request, res: Response) => {
    try {
        const result = await googleAdsService.importCampaign(req.body);
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/import/csv', async (req: Request, res: Response) => {
    try {
        const { filePath, customerId, defaultBudget, defaultCampaignType, defaultBiddingStrategy } = req.body;
        
        if (!filePath || !customerId) {
            res.status(400).json({ success: false, error: 'File path and customer ID are required' });
            return;
        }

        const result = await googleAdsCsvParser.importFromCsv(filePath, {
            customerId,
            defaultBudget: defaultBudget || 100,
            defaultCampaignType: defaultCampaignType || 'search',
            defaultBiddingStrategy: defaultBiddingStrategy || 'manual_cpc'
        });

        if (result.success) {
            res.json({ success: true, data: result });
        } else {
            res.status(400).json({ success: false, data: result });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/insights', async (req: Request, res: Response) => {
    try {
        const { customerId } = req.query;
        if (!customerId) {
            res.status(400).json({ success: false, error: 'Customer ID is required' });
            return;
        }
        const insights = await googleAdsService.generateInsights(customerId as string);
        res.json({ success: true, data: insights });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.get('/recommendations', async (req: Request, res: Response) => {
    try {
        const { customerId } = req.query;
        if (!customerId) {
            res.status(400).json({ success: false, error: 'Customer ID is required' });
            return;
        }
        const insights = await googleAdsService.generateInsights(customerId as string);
        const recommendations = googleAdsService.generateRecommendations(insights);
        res.json({ success: true, data: recommendations });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

router.post('/parse/csv', async (req: Request, res: Response) => {
    try {
        const { content, customerId, defaultBudget } = req.body;
        
        if (!content || !customerId) {
            res.status(400).json({ success: false, error: 'Content and customer ID are required' });
            return;
        }

        const result = googleAdsCsvParser.parseContent(content, {
            customerId,
            defaultBudget: defaultBudget || 100
        });

        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

export default router;
